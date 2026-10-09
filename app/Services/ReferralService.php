<?php

namespace App\Services;

use App\Models\Invoice;
use App\Models\Referral;
use App\Models\ReferralCommission;
use Illuminate\Support\Facades\Log;

class ReferralService
{
    /**
     * Record a referral commission when a referred client pays an invoice.
     * Safe to call multiple times — dedupes by invoice_id.
     */
    public function recordCommissionForInvoice(Invoice $invoice): void
    {
        if ($invoice->status !== 'paid') {
            return;
        }

        $referral = Referral::where('referred_client_id', $invoice->client_id)
            ->whereNotIn('status', ['cancelled', 'expired'])
            ->first();

        if (!$referral) {
            return;
        }

        // Expiry check
        if ($referral->expires_at && $referral->expires_at->isPast()) {
            $referral->update(['status' => 'expired']);
            return;
        }

        // Already recorded?
        if (ReferralCommission::where('invoice_id', $invoice->id)->exists()) {
            return;
        }

        // First payment → activate + set expiry
        if (!$referral->first_payment_at) {
            $referral->first_payment_at = now();
            $referral->expires_at = now()->addMonths($referral->commission_months);
            $referral->status = 'active';
        }

        $commissionAmount = round(((float) $invoice->amount) * ((float) $referral->commission_rate / 100), 2);

        if ($commissionAmount <= 0) {
            return;
        }

        try {
            ReferralCommission::create([
                'referral_id' => $referral->id,
                'invoice_id' => $invoice->id,
                'invoice_amount' => $invoice->amount,
                'commission_amount' => $commissionAmount,
                'status' => 'pending',
            ]);

            $referral->increment('total_earned', $commissionAmount);
            $referral->save();
        } catch (\Exception $e) {
            Log::warning('Referral commission failed', [
                'invoice_id' => $invoice->id,
                'error' => $e->getMessage(),
            ]);
        }
    }
}