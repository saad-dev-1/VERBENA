<?php

namespace Tests\Feature;

use App\Models\Client;
use App\Models\ContactMessage;
use App\Models\Invoice;
use App\Models\PaymentSubmission;
use App\Models\SupportTicket;
use App\Models\TicketReply;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\CreatesClients;
use Tests\TestCase;

class SecurityTest extends TestCase
{
    use CreatesClients, RefreshDatabase;

    public function test_pages_carry_security_headers_and_a_matching_nonce(): void
    {
        $response = $this->get('/')->assertOk()
            ->assertHeader('X-Frame-Options', 'DENY')
            ->assertHeader('X-Content-Type-Options', 'nosniff');

        $policy = $response->headers->get('Content-Security-Policy');
        $this->assertSame(1, preg_match("/script-src 'self' 'nonce-([^']+)'/", $policy, $match));
        $this->assertDoesNotMatchRegularExpression('/<script(?![^>]*(nonce="'.preg_quote($match[1], '/').'"|application\/json))[^>]*>/', $response->getContent());

        $this->get('/no-such-page')->assertNotFound()->assertHeader('X-Frame-Options', 'DENY');
    }

    public function test_other_sites_get_no_cors_access(): void
    {
        $this->get('/', ['Origin' => 'https://evil.example'])->assertHeaderMissing('Access-Control-Allow-Origin');
        $this->get('/sanctum/csrf-cookie')->assertNotFound();
    }

    public function test_the_demo_admin_never_sees_real_people(): void
    {
        config(['verbena.demo_enabled' => true]);
        [$user, $client] = $this->clientOnPlan();
        $ticket = SupportTicket::create(['client_id' => $client->id, 'subject' => 'Real', 'message' => 'Real', 'status' => 'open']);
        $reply = TicketReply::create(['support_ticket_id' => $ticket->id, 'user_id' => $user->id, 'message' => 'Real', 'is_admin' => false]);
        $invoice = Invoice::create(['client_id' => $client->id, 'invoice_number' => 'REAL-1', 'amount' => 400, 'status' => 'unpaid', 'issued_at' => now()]);
        $payment = PaymentSubmission::create(['client_id' => $client->id, 'invoice_id' => $invoice->id, 'amount' => 400, 'currency' => 'USD', 'method' => 'wise', 'status' => 'pending']);
        $this->post('/contact', ['name' => 'Real Visitor', 'email' => 'real@visitor.example', 'message' => 'Private'])->assertSessionHasNoErrors();

        $this->post('/demo/admin')->assertRedirect('/admin/dashboard');

        $this->get('/admin/messages')->assertOk()->assertDontSee('real@visitor.example')
            ->assertInertia(fn ($page) => $page->has('messages', 2));
        $this->get('/admin/clients')->assertInertia(fn ($page) => $page->has('clients', 4));
        $this->get('/admin/dashboard')->assertOk()->assertDontSee($user->email)->assertDontSee('Acme Studio');
        $this->get("/admin/tickets/{$ticket->id}")->assertNotFound();
        $this->get("/files/payment-proofs/{$payment->id}")->assertNotFound();
        $this->get("/files/ticket-attachments/{$reply->id}")->assertNotFound();
        $this->get("/files/logo/{$client->id}")->assertNotFound();
        $this->assertStringNotContainsString('Acme Studio', $this->get('/admin/clients/export')->streamedContent());

        $this->flushSession();
        $this->actingAs($this->admin())->get('/admin/messages')->assertSee('real@visitor.example');
    }

    public function test_the_daily_rebuild_keeps_real_messages_and_replaces_sample_ones(): void
    {
        config(['verbena.demo_enabled' => true]);
        ContactMessage::create(['name' => 'Real', 'email' => 'real@visitor.example', 'message' => 'Hi', 'status' => 'new']);

        $this->post('/demo/client');
        $this->travel(1)->days();
        $this->post('/demo/client');
        $this->post('/logout');

        $this->assertSame(3, ContactMessage::count());
    }

    public function test_the_contact_form_refuses_the_sample_domain(): void
    {
        $this->post('/contact', ['name' => 'X', 'email' => 'x@verbena.demo', 'message' => 'Spam'])->assertSessionHasErrors('email');
    }

    public function test_clients_never_receive_staff_notes_or_staff_details(): void
    {
        [$user, $client] = $this->clientOnPlan();
        $admin = $this->admin();
        $ticket = SupportTicket::create(['client_id' => $client->id, 'subject' => 'Help', 'message' => 'Hi', 'status' => 'open', 'internal_notes' => 'difficult client']);
        TicketReply::create(['support_ticket_id' => $ticket->id, 'user_id' => $admin->id, 'message' => 'Hello', 'is_admin' => true]);

        foreach (['/support', "/support/{$ticket->id}"] as $url) {
            $this->actingAs($user)->get($url)->assertOk()->assertDontSee('difficult client')->assertDontSee($admin->email);
        }

        $this->actingAs($admin)->get("/admin/tickets/{$ticket->id}")->assertSee('difficult client');
    }

    public function test_changing_the_email_needs_the_password(): void
    {
        [$user] = $this->clientOnPlan();
        $change = ['name' => 'New', 'email' => 'New@Example.com'];

        $this->actingAs($user)->post('/settings/profile', $change)->assertSessionHasErrors('current_password');
        $this->actingAs($user)->patch('/profile', ['name' => 'New', 'email' => 'new@example.com'])->assertSessionHasErrors('current_password');
        $this->actingAs($user)->post('/settings/profile', $change + ['current_password' => 'password'])->assertSessionHasNoErrors();

        $this->assertSame('new@example.com', $user->fresh()->email);
        $this->assertNull($user->fresh()->email_verified_at);
    }

    public function test_nobody_can_make_themselves_admin(): void
    {
        $this->post('/register', [
            'name' => 'Eve', 'email' => 'eve@example.com', 'password' => 'password', 'password_confirmation' => 'password', 'is_admin' => true,
        ]);
        $user = User::where('email', 'eve@example.com')->sole();
        $this->post('/settings/profile', ['name' => 'Eve', 'email' => 'eve@example.com', 'is_admin' => true]);
        $user->update(['is_admin' => true]);

        $this->assertFalse($user->fresh()->is_admin);
    }

    public function test_forgot_password_does_not_reveal_accounts(): void
    {
        User::factory()->create(['email' => 'known@example.com']);

        $this->post('/forgot-password', ['email' => 'known@example.com'])->assertSessionHasNoErrors();
        $known = session('status');
        $this->post('/forgot-password', ['email' => 'unknown@example.com'])->assertSessionHasNoErrors();

        $this->assertSame($known, session('status'));
    }

    public function test_password_checks_are_rate_limited(): void
    {
        [$user] = $this->clientOnPlan();
        $try = ['current_password' => 'wrong', 'password' => 'new-password1', 'password_confirmation' => 'new-password1'];

        for ($i = 0; $i < 6; $i++) {
            $this->actingAs($user)->post('/settings/password', $try);
        }

        $this->actingAs($user)->post('/settings/password', ['current_password' => 'password'] + $try);
        $this->assertTrue(password_verify('password', $user->fresh()->password));
    }

    public function test_an_admin_can_view_as_a_client_and_come_back(): void
    {
        [$user, $client] = $this->clientOnPlan();
        $admin = $this->admin();

        $this->actingAs($admin)->post("/admin/clients/{$client->id}/impersonate")->assertRedirect('/dashboard');
        $this->assertAuthenticatedAs($user);
        $this->get('/admin/dashboard')->assertForbidden();

        $this->post('/admin/stop-impersonating')->assertRedirect('/admin/dashboard');
        $this->assertAuthenticatedAs($admin);

        $this->post("/admin/clients/{$client->id}/impersonate");
        $this->travel(3)->hours();
        $this->get('/dashboard')->assertRedirect('/admin/dashboard');
        $this->assertAuthenticatedAs($admin);
    }

    public function test_a_client_cannot_use_the_way_back_to_admin(): void
    {
        [$user] = $this->clientOnPlan();
        $this->admin();

        $this->actingAs($user)->post('/admin/stop-impersonating')->assertForbidden();
        $this->assertAuthenticatedAs($user);
    }

    public function test_a_suspended_client_only_reaches_billing_and_support(): void
    {
        [$user, $client] = $this->clientOnPlan();
        $client->update(['status' => 'suspended']);

        $this->actingAs($user)->get('/dashboard')->assertRedirect('/support');
        $this->actingAs($user)->post('/content/generate', [])->assertRedirect('/support');
        $this->actingAs($user)->get('/support')->assertOk();
        $this->actingAs($user)->get('/billing')->assertOk();
    }

    public function test_the_client_export_neutralises_spreadsheet_formulas(): void
    {
        [, $client] = $this->clientOnPlan();
        Client::whereKey($client->id)->update(['company_name' => '=HYPERLINK("https://evil.example")']);

        $csv = $this->actingAs($this->admin())->get('/admin/clients/export')->streamedContent();

        $this->assertStringContainsString("'=HYPERLINK", $csv);
    }
}
