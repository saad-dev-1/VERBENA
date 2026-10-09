<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class SubscriptionController extends Controller
{
    /** Prices per plan. */
    protected const PRICES = [
        'starter' => 400,
        'growth' => 800,
        'premium' => 1500,
    ];

    /**
     * Upgrade or change plan (owner / client admin only — enforced by route middleware).
     */
    public function upgrade(Request $request)
    {
        $validated = $request->validate([
            'plan' => 'required|in:starter,growth,premium',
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

        $subscription->update([
            'plan' => $validated['plan'],
            'price' => self::PRICES[$validated['plan']],
        ]);

        return back()->with('success', 'Plan changed to ' . ucfirst($validated['plan']) . '.');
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