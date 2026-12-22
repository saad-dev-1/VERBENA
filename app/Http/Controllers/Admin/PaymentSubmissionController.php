<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Mail\PaymentApprovedMail;
use App\Mail\PaymentRejectedMail;
use App\Models\Invoice;
use App\Models\PaymentSubmission;
use App\Models\Referral;
use App\Services\ReferralService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Inertia\Inertia;

class PaymentSubmissionController extends Controller
{
    public function paymentSubmissions(Request $request)
    {
        $status = $this->textInput($request, 'status', 'pending');
        $search = $this->textInput($request, 'search');

        $query = PaymentSubmission::with(['client', 'invoice', 'reviewer']);

        if ($status !== 'all') {
            $query->where('status', $status);
        }

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('reference_number', 'like', "%{$search}%")
                    ->orWhereHas('client', function ($cq) use ($search) {
                        $cq->where('company_name', 'like', "%{$search}%");
                    })
                    ->orWhereHas('invoice', function ($iq) use ($search) {
                        $iq->where('invoice_number', 'like', "%{$search}%");
                    });
            });
        }

        $submissions = $query->latest()->paginate(20)->withQueryString();

        $stats = [
            'pending' => PaymentSubmission::where('status', 'pending')->count(),
            'approved' => PaymentSubmission::where('status', 'approved')->count(),
            'rejected' => PaymentSubmission::where('status', 'rejected')->count(),
            'pending_amount' => (float) PaymentSubmission::where('status', 'pending')->sum('amount'),
        ];

        return Inertia::render('Admin/PaymentSubmissions', [
            'submissions' => $submissions,
            'stats' => $stats,
            'filters' => [
                'status' => $status,
                'search' => $search,
            ],
            'methods' => PaymentSubmission::methods(),
        ]);
    }

    public function approvePaymentSubmission($id)
    {
        $approved = DB::transaction(function () use ($id) {
            $submission = PaymentSubmission::whereKey($id)->lockForUpdate()->firstOrFail();

            if (! $submission->isPending()) {
                return null;
            }

            $submission->update([
                'status' => 'approved',
                'reviewed_by' => Auth::id(),
                'reviewed_at' => now(),
            ]);

            if ($submission->invoice) {
                $submission->invoice->update([
                    'status' => 'paid',
                    'paid_at' => now(),
                ]);

                // An upgrade invoice switches the plan once it is paid.
                $submission->invoice->applyPaidUpgrade();

                // Referral commission
                app(ReferralService::class)
                    ->recordCommissionForInvoice($submission->invoice->fresh());
            }

            return $submission;
        });

        if (! $approved) {
            return back()->withErrors(['error' => 'This submission has already been reviewed.']);
        }

        $submission = $approved->load(['invoice', 'client.user']);

        if ($submission->client?->owner?->email) {
            try {
                Mail::to($submission->client->owner->email)->send(new PaymentApprovedMail($submission));
            } catch (\Exception $e) {
                Log::warning('PaymentApprovedMail failed', ['error' => $e->getMessage()]);
            }
        }

        return back()->with('success', 'Payment approved. Invoice marked as paid.');
    }

    public function rejectPaymentSubmission(Request $request, $id)
    {
        $validated = $request->validate([
            'reason' => 'required|string|max:1000',
        ]);

        $submission = DB::transaction(function () use ($id, $validated) {
            $submission = PaymentSubmission::whereKey($id)->lockForUpdate()->firstOrFail();

            if (! $submission->isPending()) {
                return null;
            }

            $submission->update([
                'status' => 'rejected',
                'reviewed_by' => Auth::id(),
                'reviewed_at' => now(),
                'rejection_reason' => $validated['reason'],
            ]);

            return $submission->load(['invoice', 'client.user']);
        });

        if (! $submission) {
            return back()->withErrors(['error' => 'This submission has already been reviewed.']);
        }

        if ($submission->client?->owner?->email) {
            try {
                Mail::to($submission->client->owner->email)->send(new PaymentRejectedMail($submission, $validated['reason']));
            } catch (\Exception $e) {
                Log::warning('PaymentRejectedMail failed', ['error' => $e->getMessage()]);
            }
        }

        return back()->with('success', 'Submission rejected. Client has been notified.');
    }
}
