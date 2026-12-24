<?php

namespace App\Http\Controllers;

use App\Mail\PaymentSubmittedMail;
use App\Models\Client;
use App\Models\Invoice;
use App\Models\PaymentSubmission;
use App\Models\User;
use App\Support\PrivateFiles;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class PaymentSubmissionController extends Controller
{
    /**
     * Show client's own submission history.
     */
    public function index()
    {
        /** @var User $user */
        $user = Auth::user();
        $client = $user->client();

        if (! $client) {
            return Inertia::render('Billing', [
                'submissions' => [],
            ]);
        }

        $submissions = PaymentSubmission::where('client_id', $client->id)
            ->with(['invoice', 'reviewer:id,name'])
            ->latest()
            ->take(50)
            ->get();

        return response()->json(['submissions' => $submissions]);
    }

    /**
     * Submit payment proof for an unpaid invoice.
     */
    public function store(Request $request)
    {
        /** @var User $user */
        $user = Auth::user();
        $client = $user->client();

        if (! $client) {
            return back()->withErrors(['error' => 'Client profile not found.']);
        }

        if (! $user->canManageBilling($client)) {
            abort(403, 'You do not have permission to submit payments.');
        }

        $validated = $request->validate([
            'invoice_id' => 'required|exists:invoices,id',
            // Only an account that is shown on the Billing page.
            'method' => ['required', Rule::in(array_keys(array_filter(config('verbena.payment.methods'), fn ($m) => $m['enabled'])))],
            'reference_number' => 'nullable|string|max:255',
            'client_notes' => 'nullable|string|max:1000',
            'proof' => 'nullable|file|max:'.(config('verbena.payment.proof_max_size', 5120)).'|mimes:'.config('verbena.payment.proof_mimes', 'jpg,jpeg,png,pdf,webp'),
        ]);

        $invoice = Invoice::findOrFail($validated['invoice_id']);

        if ($invoice->client_id !== $client->id) {
            abort(403);
        }

        if ($invoice->status === 'paid') {
            return back()->withErrors(['error' => 'This invoice is already paid.']);
        }

        // Block if a pending submission already exists for this invoice
        $existingPending = PaymentSubmission::where('invoice_id', $invoice->id)
            ->where('status', 'pending')
            ->exists();

        if ($existingPending) {
            return back()->withErrors(['error' => 'You already have a pending submission for this invoice. Please wait for admin review.']);
        }

        $proofPath = null;
        $proofName = null;

        if ($request->hasFile('proof')) {
            $file = $request->file('proof');
            $proofName = $file->getClientOriginalName();
            $proofPath = PrivateFiles::store($file, 'payment-proofs/'.$client->id, 'proof');
        }

        $submission = PaymentSubmission::create([
            'client_id' => $client->id,
            'invoice_id' => $invoice->id,
            'subscription_id' => $client->subscription()->whereIn('status', ['active', 'cancelled'])->latest()->value('id'),
            'amount' => $invoice->amount,
            'currency' => 'PKR',
            'method' => $validated['method'],
            'reference_number' => $validated['reference_number'] ?? null,
            'proof_path' => $proofPath,
            'proof_original_name' => $proofName,
            'client_notes' => $validated['client_notes'] ?? null,
            'status' => 'pending',
        ]);

        // Notify all admins
        $admins = User::where('is_admin', true)->where('is_demo', false)->get();
        foreach ($admins as $admin) {
            try {
                Mail::to($admin->email)->send(new PaymentSubmittedMail($submission));
            } catch (\Exception $e) {
                Log::warning('PaymentSubmittedMail failed for admin', [
                    'admin_id' => $admin->id,
                    'error' => $e->getMessage(),
                ]);
            }
        }

        return back()->with('success', 'Payment proof submitted. Our team will verify within 24 hours.');
    }
}
