<?php

namespace Tests\Feature;

use App\Models\Client;
use App\Models\ContentPiece;
use App\Models\ContentRequest;
use App\Models\Invoice;
use App\Models\Subscription;
use App\Models\User;
use App\Services\PlanUsage;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;
use Tests\Concerns\CreatesClients;
use Tests\TestCase;

class OperationsTest extends TestCase
{
    use CreatesClients, RefreshDatabase;

    private function fakeGemini(): void
    {
        config(['services.gemini.key' => 'test-key']);
        Http::fake(['generativelanguage.googleapis.com/*' => Http::response([
            'candidates' => [['content' => ['parts' => [['text' => "# Fresh Title\n\n## Part\n\nBody text here."]]]]],
            'usageMetadata' => ['totalTokenCount' => 10],
        ])]);
    }

    public function test_without_a_worker_the_form_returns_and_the_page_asks_for_the_draft(): void
    {
        config(['verbena.ai_generation' => 'browser']);
        $this->fakeGemini();
        [$user] = $this->clientOnPlan('growth');

        $this->actingAs($user)->post('/content/generate', ['type' => 'social', 'title' => 'Tips', 'topic' => 'Three tips'])
            ->assertRedirect();
        $request = ContentRequest::sole();
        $this->assertSame('in_progress', $request->status);
        Http::assertNothingSent();

        $this->actingAs($user)->postJson("/requests/{$request->id}/generate")->assertOk()->assertJson(['status' => 'completed']);
        $this->assertSame('Fresh Title', ContentPiece::sole()->title);

        // Asking again does not write a second piece.
        $this->actingAs($user)->postJson("/requests/{$request->id}/generate")->assertOk();
        $this->assertSame(1, ContentPiece::count());
    }

    public function test_a_failed_draft_is_marked_and_not_counted(): void
    {
        config(['verbena.ai_generation' => 'browser', 'services.gemini.key' => 'test-key']);
        Http::fake(['generativelanguage.googleapis.com/*' => Http::response([], 503)]);
        [$user, $client] = $this->clientOnPlan('growth');

        $this->actingAs($user)->post('/content/generate', ['type' => 'social', 'title' => 'Tips', 'topic' => 'x']);
        $request = ContentRequest::sole();

        $this->actingAs($user)->postJson("/requests/{$request->id}/generate")->assertJson(['status' => 'failed']);
        $this->assertSame(0, app(PlanUsage::class)->used($client, 'social'));
    }

    public function test_nobody_else_can_trigger_a_draft(): void
    {
        config(['verbena.ai_generation' => 'browser']);
        [$user] = $this->clientOnPlan();
        [$other] = $this->clientOnPlan();
        $this->actingAs($user)->post('/content/generate', ['type' => 'social', 'title' => 'Tips', 'topic' => 'x']);

        $this->actingAs($other)->postJson('/requests/'.ContentRequest::sole()->id.'/generate')->assertForbidden();
    }

    public function test_the_daily_cron_needs_its_secret_and_runs_the_jobs(): void
    {
        Mail::fake();
        config(['verbena.cron_secret' => 'top-secret', 'verbena.backup_email' => 'owner@example.com']);
        [, $client] = $this->clientOnPlan();
        $subscription = Subscription::where('client_id', $client->id)->sole();
        $subscription->update(['renews_at' => now()->subDay()]);

        $this->get('/cron/daily')->assertNotFound();
        $this->get('/cron/daily', ['Authorization' => 'Bearer wrong'])->assertNotFound();

        $this->get('/cron/daily', ['Authorization' => 'Bearer top-secret'])->assertOk()
            ->assertJsonPath('subscriptions:renew.ok', true)
            ->assertJsonPath('verbena:backup.ok', true);

        $this->assertSame(1, Invoice::where('client_id', $client->id)->where('status', 'unpaid')->count());
        $this->assertTrue($subscription->fresh()->renews_at->isFuture());

        // A second run the same day bills nothing twice.
        $this->get('/cron/daily', ['Authorization' => 'Bearer top-secret'])->assertOk();
        $this->assertSame(1, Invoice::where('client_id', $client->id)->count());
    }

    public function test_cancelled_plans_end_after_their_paid_month(): void
    {
        [, $client] = $this->clientOnPlan();
        Subscription::where('client_id', $client->id)->update(['status' => 'cancelled', 'renews_at' => now()->subHour()]);

        $this->artisan('subscriptions:expire')->assertSuccessful();

        $this->assertSame('expired', Subscription::where('client_id', $client->id)->value('status'));
    }

    public function test_a_backup_can_be_restored(): void
    {
        [$user, $client] = $this->clientOnPlan();
        ContentPiece::create(['client_id' => $client->id, 'type' => 'blog', 'title' => 'Keep me', 'body' => 'Body', 'status' => 'draft']);
        $file = tempnam(sys_get_temp_dir(), 'bk');

        $this->artisan('verbena:backup', ['--path' => $file])->assertSuccessful();

        ContentPiece::query()->delete();
        $client->delete();
        User::factory()->create(['email' => 'after@example.com']);

        $this->artisan('verbena:restore', ['file' => $file, '--force' => true])->assertSuccessful();
        @unlink($file);

        $this->assertSame('Keep me', ContentPiece::sole()->title);
        $this->assertSame($user->id, Client::find($client->id)->user_id);
        $this->assertSame(0, User::where('email', 'after@example.com')->count());
    }

    public function test_the_backup_is_emailed_to_the_owner(): void
    {
        config(['verbena.backup_email' => 'owner@example.com']);
        Mail::fake();
        $this->clientOnPlan();

        $this->artisan('verbena:backup')->assertSuccessful();
    }

    public function test_new_sign_ups_confirm_their_email_first(): void
    {
        Notification::fake();

        $this->post('/register', ['name' => 'New', 'email' => 'new@example.com', 'password' => 'password', 'password_confirmation' => 'password']);
        $user = User::where('email', 'new@example.com')->sole();

        Notification::assertSentTo($user, VerifyEmail::class);
        $this->get('/dashboard')->assertRedirect('/verify-email');

        $user->markEmailAsVerified();
        $this->actingAs($user->fresh())->get('/dashboard')->assertOk();
    }

    public function test_changing_the_email_asks_to_confirm_the_new_one(): void
    {
        Notification::fake();
        [$user] = $this->clientOnPlan();

        $this->actingAs($user)->post('/settings/profile', ['name' => 'X', 'email' => 'moved@example.com', 'current_password' => 'password']);

        Notification::assertSentTo($user->fresh(), VerifyEmail::class);
        $this->actingAs($user->fresh())->get('/dashboard')->assertRedirect('/verify-email');
    }

    public function test_mail_to_the_sample_accounts_is_never_sent(): void
    {
        Mail::raw('hi', fn ($m) => $m->to('demo@verbena.demo'));
        Mail::raw('hi', fn ($m) => $m->to('real@example.com'));

        $sent = collect(app('mailer')->getSymfonyTransport()->messages())->map(fn ($m) => $m->getEnvelope()->getRecipients()[0]->getAddress());
        $this->assertSame(['real@example.com'], $sent->all());
    }

    public function test_only_real_payment_accounts_are_offered(): void
    {
        config(['verbena.payment.methods.easypaisa.enabled' => true, 'verbena.payment.methods.easypaisa.details' => ['Account Number' => '0311']]);
        foreach (['nayapay', 'jazzcash', 'raast', 'bank_transfer', 'payoneer', 'wise'] as $m) {
            config(["verbena.payment.methods.{$m}.enabled" => false]);
        }
        [$user, $client] = $this->clientOnPlan();
        $invoice = Invoice::create(['client_id' => $client->id, 'invoice_number' => 'INV-X', 'amount' => 400, 'status' => 'unpaid', 'issued_at' => now()]);

        $this->actingAs($user)->get('/billing')->assertInertia(fn ($page) => $page->has('paymentMethods', 1)->has('paymentMethods.easypaisa'));

        $this->actingAs($user)->post('/billing/payment-submissions', ['invoice_id' => $invoice->id, 'method' => 'wise'])->assertSessionHasErrors('method');
        $this->actingAs($user)->post('/billing/payment-submissions', ['invoice_id' => $invoice->id, 'method' => 'easypaisa'])->assertSessionHasNoErrors();
    }

    public function test_the_demo_never_shows_the_real_accounts(): void
    {
        config(['verbena.demo_enabled' => true, 'verbena.payment.methods.easypaisa.enabled' => true, 'verbena.payment.methods.easypaisa.details' => ['Account Number' => '0311-REAL']]);

        $this->post('/demo/client');

        $this->get('/billing')->assertOk()->assertDontSee('0311-REAL')->assertSee('sample');
    }
}
