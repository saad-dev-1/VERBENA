<?php

namespace App\Http\Controllers;

use App\Models\Invoice;
use App\Models\PaymentSubmission;
use App\Models\User;
use App\Services\PlanUsage;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

/**
 * Billing is invoice-based: the client pays by bank transfer, JazzCash,
 * Easypaisa, Payoneer or Wise, submits proof, and an admin approves it.
 * Nothing here marks an invoice paid on its own.
 */
class BillingController extends Controller
{
    private const SAMPLE_METHODS = [
        'easypaisa' => [
            'label' => 'Easypaisa',
            'enabled' => true,
            'instructions' => 'Sample account for the demo. Real clients see your own Easypaisa number here.',
            'details' => ['Account Title' => 'Verbena Studio (sample)', 'Account Number' => '0300 0000000'],
        ],
        'bank_transfer' => [
            'label' => 'Bank Transfer',
            'enabled' => true,
            'instructions' => 'Sample account for the demo. Real clients see your own bank details here.',
            'details' => ['Bank Name' => 'Sample Bank', 'Account Title' => 'Verbena Studio (sample)', 'IBAN' => 'PK00 SAMP 0000 0000 0000 0000'],
        ],
    ];

    public function index(PlanUsage $usage)
    {
        /** @var User $user */
        $user = Auth::user();
        $client = $user->client();

        if (! $client || ! $user->canManageBilling($client)) {
            abort(403, 'You do not have permission to view billing.');
        }

        return Inertia::render('Billing', [
            'subscription' => $client->subscription()->whereIn('status', ['active', 'cancelled'])->latest()->first(),
            'invoices' => Invoice::where('client_id', $client->id)->latest('issued_at')->take(12)->get(),
            'unpaidCount' => Invoice::where('client_id', $client->id)->where('status', '!=', 'paid')->count(),
            'submissions' => PaymentSubmission::where('client_id', $client->id)
                ->with('invoice:id,invoice_number')
                ->latest()
                ->take(20)
                ->get(),
            // The demo shows made-up accounts, never the real ones.
            'paymentMethods' => $user->is_demo ? self::SAMPLE_METHODS : array_filter(config('verbena.payment.methods'), fn ($m) => $m['enabled']),
            'usage' => $usage->summary($client),
        ]);
    }

    /**
     * Download invoice as PDF-ready print view.
     */
    public function downloadInvoice(Invoice $invoice)
    {
        /** @var User $user */
        $user = Auth::user();
        $client = $user->client();

        if (! $client || $invoice->client_id !== $client->id) {
            abort(403);
        }

        if (! $user->canManageBilling($client)) {
            abort(403, 'You do not have permission to view invoices.');
        }

        return view('invoices.print', [
            'invoice' => $invoice,
            'client' => $client,
            'user' => $user,
        ]);
    }
}
