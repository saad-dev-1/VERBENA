<?php

namespace Tests\Feature;

use App\Models\Invoice;
use App\Models\Subscription;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Tests\Concerns\CreatesClients;
use Tests\TestCase;

class TrialTest extends TestCase
{
    use CreatesClients, RefreshDatabase;

    public function test_a_new_account_starts_a_30_day_trial_with_its_first_invoice_ready(): void
    {
        $this->post('/register', [
            'name' => 'Sara Ali',
            'email' => 'sara@example.com',
            'password' => 'Secret-pass-123',
            'password_confirmation' => 'Secret-pass-123',
        ]);

        $client = User::where('email', 'sara@example.com')->sole()->client();
        $subscription = $client->subscription()->sole();

        $this->assertEqualsWithDelta(30, now()->diffInDays($subscription->trial_ends_at), 1);
        $this->assertTrue($subscription->renews_at->equalTo($subscription->trial_ends_at));
        $this->assertSame(1, Invoice::where('client_id', $client->id)->where('status', 'unpaid')->count());
        $this->assertFalse($client->trialEnded());
        $this->assertSame(30, $client->trial()['days_left']);
    }

    public function test_after_the_trial_only_billing_and_support_stay_open(): void
    {
        [$user, $client] = $this->clientOnTrial(now()->subDay());

        $this->actingAs($user)->get('/dashboard')->assertRedirect(route('billing'));
        $this->actingAs($user)->get('/content/create')->assertRedirect(route('billing'));
        $this->actingAs($user)->get('/billing')->assertOk();
        $this->assertTrue($client->trialEnded());
    }

    public function test_a_paid_first_invoice_unlocks_the_account(): void
    {
        [$user, $client] = $this->clientOnTrial(now()->subDay());
        Invoice::where('client_id', $client->id)->update(['status' => 'paid', 'paid_at' => now()]);

        $this->actingAs($user)->get('/dashboard')->assertOk();
        $this->assertNull($client->trial());
    }

    public function test_the_app_is_open_during_the_trial(): void
    {
        [$user] = $this->clientOnTrial(now()->addDays(10));

        $this->actingAs($user)->get('/dashboard')->assertOk();
    }

    public function test_the_end_of_the_trial_does_not_bill_twice(): void
    {
        $this->post('/register', [
            'name' => 'Sara Ali',
            'email' => 'sara@example.com',
            'password' => 'Secret-pass-123',
            'password_confirmation' => 'Secret-pass-123',
        ]);
        $client = User::where('email', 'sara@example.com')->sole()->client();

        $this->travel(31)->days();
        Artisan::call('subscriptions:renew');

        $this->assertSame(1, Invoice::where('client_id', $client->id)->count());
        $this->assertTrue($client->subscription()->sole()->renews_at->isFuture());
    }

    /** @return array{0: User, 1: \App\Models\Client} */
    private function clientOnTrial($endsAt): array
    {
        [$user, $client] = $this->clientOnPlan('starter');
        Subscription::where('client_id', $client->id)->update(['trial_ends_at' => $endsAt, 'renews_at' => $endsAt]);
        Invoice::create([
            'client_id' => $client->id, 'invoice_number' => 'INV-TRIAL-1', 'amount' => 400,
            'status' => 'unpaid', 'issued_at' => now(),
        ]);

        return [$user, $client];
    }
}
