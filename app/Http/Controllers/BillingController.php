<?php

namespace App\Http\Controllers;

use App\Models\Invoice;
use App\Models\PaymentMethod;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class BillingController extends Controller
{
    /**
     * Update / replace payment method (simulated — no real card processing).
     */
    public function updatePaymentMethod(Request $request)
    {
        $validated = $request->validate([
            'brand' => 'required|in:visa,mastercard,amex',
            'last_four' => 'required|digits:4',
            'exp_month' => 'required|integer|between:1,12',
            'exp_year' => 'required|integer|min:' . date('Y'),
            'holder_name' => 'nullable|string|max:255',
        ]);

        /** @var \App\Models\User $user */
        $user = Auth::user();
        $client = $user->client();

        if (!$client) {
            return back()->withErrors(['error' => 'Client not found.']);
        }

        if (!$user->canManageBilling($client)) {
            abort(403, 'You do not have permission to manage billing.');
        }

        PaymentMethod::where('client_id', $client->id)->update(['is_default' => false]);

        PaymentMethod::create([
            'client_id' => $client->id,
            'brand' => $validated['brand'],
            'last_four' => $validated['last_four'],
            'exp_month' => $validated['exp_month'],
            'exp_year' => $validated['exp_year'],
            'holder_name' => $validated['holder_name'] ?? null,
            'is_default' => true,
        ]);

        return back()->with('success', 'Payment method updated.');
    }

    /**
     * Download invoice as PDF-ready print view.
     */
    public function downloadInvoice(Invoice $invoice)
    {
        /** @var \App\Models\User $user */
        $user = Auth::user();
        $client = $user->client();

        if (!$client || $invoice->client_id !== $client->id) {
            abort(403);
        }

        if (!$user->canManageBilling($client)) {
            abort(403, 'You do not have permission to view invoices.');
        }

        return view('invoices.print', [
            'invoice' => $invoice,
            'client' => $client,
            'user' => $user,
        ]);
    }

    /**
     * Mark invoice as paid (simulated).
     */
    public function payInvoice(Invoice $invoice)
    {
        /** @var \App\Models\User $user */
        $user = Auth::user();
        $client = $user->client();

        if (!$client || $invoice->client_id !== $client->id) {
            abort(403);
        }

        if (!$user->canManageBilling($client)) {
            abort(403, 'You do not have permission to pay invoices.');
        }

        if ($invoice->status === 'paid') {
            return back()->with('success', 'Invoice already paid.');
        }

        $invoice->update([
            'status' => 'paid',
            'paid_at' => now(),
        ]);

        return back()->with('success', 'Payment successful!');
    }
}