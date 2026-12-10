<?php

namespace App\Services;

use App\Models\Client;
use App\Models\ContentRequest;
use App\Models\Subscription;

/**
 * Monthly plan limits: how many pieces of each type a client may have the
 * AI write per calendar month, and how many they have used.
 */
class PlanUsage
{
    public const TYPES = ['blog', 'social', 'email'];

    /** The subscription that currently grants access, if any. */
    public function currentSubscription(Client $client): ?Subscription
    {
        return $client->subscription()
            ->where(function ($q) {
                $q->where('status', 'active')
                    // A cancelled plan keeps working until the paid period ends.
                    ->orWhere(fn ($q) => $q->where('status', 'cancelled')->where('renews_at', '>', now()));
            })
            ->latest()
            ->first();
    }

    public function limit(Client $client, string $type): int
    {
        $plan = $this->currentSubscription($client)?->plan;

        return (int) config("verbena.plans.{$plan}.limits.{$type}", 0);
    }

    public function used(Client $client, string $type): int
    {
        return ContentRequest::where('client_id', $client->id)
            ->where('type', $type)
            ->where('is_ai_generated', true)
            ->where('status', '!=', 'failed')
            ->where('created_at', '>=', now()->startOfMonth())
            ->count();
    }

    public function remaining(Client $client, string $type): int
    {
        return max(0, $this->limit($client, $type) - $this->used($client, $type));
    }

    /**
     * @return array{plan: string|null, resets_on: string, types: array<string, array{used: int, limit: int}>}
     */
    public function summary(Client $client): array
    {
        $types = [];
        foreach (self::TYPES as $type) {
            $types[$type] = ['used' => $this->used($client, $type), 'limit' => $this->limit($client, $type)];
        }

        return [
            'plan' => $this->currentSubscription($client)?->plan,
            'resets_on' => now()->startOfMonth()->addMonth()->toDateString(),
            'types' => $types,
        ];
    }
}
