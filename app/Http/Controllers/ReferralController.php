<?php

namespace App\Http\Controllers;

use App\Models\Referral;
use App\Models\ReferralCommission;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class ReferralController extends Controller
{
    /**
     * Client's affiliate dashboard.
     */
    public function index()
    {
        /** @var \App\Models\User $user */
        $user = Auth::user();
        $client = $user->client();

        if (!$client) {
            return Inertia::render('Referrals', [
                'referralCode' => null,
                'stats' => $this->emptyStats(),
                'referrals' => [],
                'commissions' => [],
            ]);
        }

        // Ensure code exists
        $code = $client->ensureReferralCode();

        $referrals = Referral::where('referrer_client_id', $client->id)
            ->with(['referred:id,company_name,created_at'])
            ->latest()
            ->get()
            ->map(fn ($r) => [
                'id' => $r->id,
                'referred_company' => $r->referred?->company_name ?? $r->referred_email ?? '—',
                'status' => $r->status,
                'commission_rate' => (float) $r->commission_rate,
                'total_earned' => (float) $r->total_earned,
                'total_paid' => (float) $r->total_paid,
                'pending_balance' => $r->pendingBalance(),
                'first_payment_at' => $r->first_payment_at,
                'expires_at' => $r->expires_at,
                'created_at' => $r->created_at,
            ]);

        $commissions = ReferralCommission::whereHas('referral', function ($q) use ($client) {
                $q->where('referrer_client_id', $client->id);
            })
            ->with(['invoice:id,invoice_number', 'referral:id,referred_client_id'])
            ->latest()
            ->take(20)
            ->get()
            ->map(fn ($c) => [
                'id' => $c->id,
                'invoice_number' => $c->invoice?->invoice_number,
                'invoice_amount' => (float) $c->invoice_amount,
                'commission_amount' => (float) $c->commission_amount,
                'status' => $c->status,
                'paid_at' => $c->paid_at,
                'created_at' => $c->created_at,
            ]);

        $totalEarned = (float) Referral::where('referrer_client_id', $client->id)->sum('total_earned');
        $totalPaid = (float) Referral::where('referrer_client_id', $client->id)->sum('total_paid');
        $activeCount = Referral::where('referrer_client_id', $client->id)->where('status', 'active')->count();
        $pendingCount = Referral::where('referrer_client_id', $client->id)->where('status', 'pending')->count();

        return Inertia::render('Referrals', [
            'referralCode' => $code,
            'referralLink' => url('/register?ref=' . $code),
            'stats' => [
                'total_earned' => $totalEarned,
                'total_paid' => $totalPaid,
                'pending_balance' => $totalEarned - $totalPaid,
                'active_referrals' => $activeCount,
                'pending_referrals' => $pendingCount,
                'total_referrals' => $activeCount + $pendingCount,
            ],
            'referrals' => $referrals,
            'commissions' => $commissions,
        ]);
    }

    protected function emptyStats(): array
    {
        return [
            'total_earned' => 0,
            'total_paid' => 0,
            'pending_balance' => 0,
            'active_referrals' => 0,
            'pending_referrals' => 0,
            'total_referrals' => 0,
        ];
    }
}