<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Referral;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class ReferralController extends Controller
{
    public function referrals(Request $request)
    {
        $status = $this->textInput($request, 'status', 'all');

        $query = Referral::with(['referrer:id,company_name', 'referred:id,company_name']);

        if ($status !== 'all') {
            $query->where('status', $status);
        }

        $referrals = $query->latest()->paginate(20)->withQueryString();

        $stats = [
            'total' => Referral::count(),
            'active' => Referral::where('status', 'active')->count(),
            'pending' => Referral::where('status', 'pending')->count(),
            'expired' => Referral::where('status', 'expired')->count(),
            'total_earned' => (float) Referral::sum('total_earned'),
            'total_paid' => (float) Referral::sum('total_paid'),
            'pending_payouts' => (float) Referral::sum('total_earned') - (float) Referral::sum('total_paid'),
        ];

        return Inertia::render('Admin/Referrals', [
            'referrals' => $referrals,
            'stats' => $stats,
            'filters' => ['status' => $status],
        ]);
    }

    public function payReferralCommission(Request $request, $referralId)
    {
        $validated = $request->validate([
            'amount' => 'required|numeric|min:0.01',
            'payment_reference' => 'nullable|string|max:255',
        ]);

        $referral = Referral::findOrFail($referralId);

        $pendingBalance = $referral->pendingBalance();
        if ($validated['amount'] > $pendingBalance) {
            return back()->withErrors(['error' => 'Amount exceeds pending balance ($'.number_format($pendingBalance, 2).').']);
        }

        $remaining = (float) $validated['amount'];
        $pendingCommissions = $referral->commissions()->pending()->oldest()->get();

        foreach ($pendingCommissions as $c) {
            if ($remaining <= 0) {
                break;
            }

            $commissionAmount = (float) $c->commission_amount;

            if ($commissionAmount <= $remaining) {
                $c->update([
                    'status' => 'paid',
                    'paid_at' => now(),
                    'paid_by' => Auth::id(),
                    'payment_reference' => $validated['payment_reference'] ?? null,
                ]);
                $remaining -= $commissionAmount;
            }
        }

        $referral->increment('total_paid', $validated['amount']);

        return back()->with('success', 'Payout recorded: $'.number_format($validated['amount'], 2));
    }

    public function toggleReferralStatus($referralId)
    {
        $referral = Referral::findOrFail($referralId);

        $newStatus = match ($referral->status) {
            'active' => 'cancelled',
            'cancelled' => 'active',
            'pending' => 'cancelled',
            'expired' => 'active',
            default => 'active',
        };

        $referral->update(['status' => $newStatus]);

        return back()->with('success', 'Referral status updated to '.$newStatus.'.');
    }
}
