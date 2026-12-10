<?php

namespace Tests\Concerns;

use App\Models\Client;
use App\Models\Subscription;
use App\Models\User;

trait CreatesClients
{
    /** @return array{0: User, 1: Client} */
    protected function clientOnPlan(string $plan = 'starter'): array
    {
        $user = User::factory()->create(['onboarding_completed_at' => now()]);

        $client = Client::create([
            'user_id' => $user->id,
            'company_name' => 'Acme Studio',
            'brand_tone' => 'Friendly',
            'status' => 'active',
        ]);

        Subscription::create([
            'client_id' => $client->id,
            'plan' => $plan,
            'price' => config("verbena.plans.{$plan}.price"),
            'status' => 'active',
            'starts_at' => now(),
            'renews_at' => now()->addMonth(),
        ]);

        return [$user, $client];
    }

    protected function admin(): User
    {
        return User::factory()->create(['is_admin' => true, 'onboarding_completed_at' => now()]);
    }
}
