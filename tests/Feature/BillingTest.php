<?php

namespace Tests\Feature;

use App\Models\Invoice;
use App\Models\PaymentSubmission;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\CreatesClients;
use Tests\TestCase;

class BillingTest extends TestCase
{
    use CreatesClients, RefreshDatabase;

    public function test_an_invoice_cannot_be_marked_paid_without_a_payment(): void
    {
        [$user, $client] = $this->clientOnPlan();
        $invoice = Invoice::create([
            'client_id' => $client->id, 'invoice_number' => 'INV-T-1', 'amount' => 400,
            'status' => 'unpaid', 'issued_at' => now(),
        ]);

        $this->actingAs($user)->post("/billing/invoices/{$invoice->id}/pay")->assertNotFound();
        $this->actingAs($user)->post('/billing/payment-method', ['brand' => 'visa'])->assertNotFound();

        $this->assertSame('unpaid', $invoice->fresh()->status);
    }

    public function test_upgrading_raises_an_invoice_and_keeps_the_current_plan(): void
    {
        [$user, $client] = $this->clientOnPlan('starter');

        $this->actingAs($user)->post('/billing/upgrade', ['plan' => 'growth'])->assertSessionHasNoErrors();

        $invoice = Invoice::where('client_id', $client->id)->where('plan', 'growth')->sole();
        $this->assertSame(config('verbena.plans.growth.price') - config('verbena.plans.starter.price'), $invoice->amount);
        $this->assertSame('unpaid', $invoice->status);
        $this->assertSame('starter', $client->subscription()->first()->plan);
    }

    public function test_changing_the_upgrade_before_paying_replaces_the_invoice(): void
    {
        [$user, $client] = $this->clientOnPlan('starter');

        $this->actingAs($user)->post('/billing/upgrade', ['plan' => 'growth']);
        $this->actingAs($user)->post('/billing/upgrade', ['plan' => 'premium']);

        $invoice = Invoice::where('client_id', $client->id)->whereNotNull('plan')->sole();
        $this->assertSame('premium', $invoice->plan);
        $this->assertSame(config('verbena.plans.premium.price') - config('verbena.plans.starter.price'), $invoice->amount);
    }

    public function test_approving_the_payment_switches_the_plan(): void
    {
        [$user, $client] = $this->clientOnPlan('starter');
        $this->actingAs($user)->post('/billing/upgrade', ['plan' => 'growth']);
        $invoice = Invoice::where('plan', 'growth')->sole();

        $this->actingAs($user)->post('/billing/payment-submissions', [
            'invoice_id' => $invoice->id, 'method' => 'bank_transfer', 'reference_number' => 'TRX-1',
        ])->assertSessionHasNoErrors();

        $submission = PaymentSubmission::sole();
        $this->actingAs($this->admin())->post("/admin/payment-submissions/{$submission->id}/approve");

        $this->assertSame('paid', $invoice->fresh()->status);
        $subscription = $client->subscription()->first();
        $this->assertSame('growth', $subscription->plan);
        $this->assertSame(config('verbena.plans.growth.price'), $subscription->price);
    }

    public function test_moving_to_a_cheaper_plan_applies_at_once(): void
    {
        [$user, $client] = $this->clientOnPlan('premium');

        $this->actingAs($user)->post('/billing/upgrade', ['plan' => 'starter']);

        $this->assertSame('starter', $client->subscription()->first()->plan);
        $this->assertSame(0, Invoice::where('client_id', $client->id)->count());
    }

    public function test_billing_page_shows_usage(): void
    {
        [$user] = $this->clientOnPlan('growth');

        $this->actingAs($user)->get('/billing')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Billing')
                ->where('usage.plan', 'growth')
                ->where('usage.types.email.limit', 2)
                ->missing('paymentMethod'));
    }
}
