<?php

namespace App\Http\Controllers;

use App\Models\Invoice;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class SubscriptionController extends Controller
{
    /**
     * Change plan (owner / client admin only — enforced by route middleware).
     *
     * A move to a cheaper plan applies at once. A move to a dearer plan
     * raises an invoice for the difference, and the plan switches when an
     * admin approves the payment for it (see Invoice::applyPaidUpgrade).
     */
    public function upgrade(Request $request)
    {
        $validated = $request->validate([
            'plan' => ['required', Rule::in(array_keys(config('verbena.plans')))],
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

        $subscription = $client->subscription()->where('status', 'active')->first();
        if (!$subscription) {
            return back()->withErrors(['error' => 'No active subscription.']);
        }

        $plan = $validated['plan'];
        $name = ucfirst($plan);
        $price = (int) config("verbena.plans.{$plan}.price");

        if ($subscription->plan === $plan) {
            return back()->withErrors(['error' => "You are already on the {$name} plan."]);
        }

        if ($price <= $subscription->price) {
            $subscription->update(['plan' => $plan, 'price' => $price]);

            return back()->with('success', "Plan changed to {$name}. The new price applies from your next invoice.");
        }

        // One open upgrade at a time. An unpaid one with no proof sent yet is
        // replaced, so the client can change their mind before paying.
        $openUpgrade = Invoice::where('client_id', $client->id)
            ->whereNotNull('plan')
            ->where('status', '!=', 'paid')
            ->first();

        if ($openUpgrade) {
            if ($openUpgrade->latestPendingSubmission()) {
                return back()->withErrors(['error' => "Your payment for invoice {$openUpgrade->invoice_number} is being reviewed. You can change plan again once it is approved."]);
            }
            $openUpgrade->delete();
        }

        $invoice = Invoice::create([
            'client_id' => $client->id,
            'invoice_number' => Invoice::newNumber($client->id, 'U'),
            'amount' => $price - $subscription->price,
            'plan' => $plan,
            'status' => 'unpaid',
            'issued_at' => now(),
        ]);

        return back()->with('success', "Invoice {$invoice->invoice_number} created for the upgrade. Pay it and submit proof below: your plan switches to {$name} as soon as we approve the payment.");
    }

    /**
     * Cancel subscription.
     */
    public function cancel()
    {
        /** @var \App\Models\User $user */
        $user = Auth::user();
        $client = $user->client();

        if (!$client) {
            return back()->withErrors(['error' => 'Client not found.']);
        }

        if (!$user->canManageBilling($client)) {
            abort(403, 'You do not have permission to manage billing.');
        }

        $subscription = $client->subscription()->where('status', 'active')->first();
        if (!$subscription) {
            return back()->withErrors(['error' => 'No active subscription.']);
        }

        $subscription->update([
            'status' => 'cancelled',
            'cancelled_at' => now(),
        ]);

        return back()->with('success', 'Subscription cancelled. It will remain active until end of billing period.');
    }

    /**
     * Resume cancelled subscription.
     */
    public function resume()
    {
        /** @var \App\Models\User $user */
        $user = Auth::user();
        $client = $user->client();

        if (!$client) {
            return back()->withErrors(['error' => 'Client not found.']);
        }

        if (!$user->canManageBilling($client)) {
            abort(403, 'You do not have permission to manage billing.');
        }

        $subscription = $client->subscription()->where('status', 'cancelled')->latest()->first();
        if (!$subscription) {
            return back()->withErrors(['error' => 'No cancelled subscription found.']);
        }

        $subscription->update([
            'status' => 'active',
            'cancelled_at' => null,
        ]);

        return back()->with('success', 'Subscription resumed.');
    }
}