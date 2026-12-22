<?php

namespace Tests\Feature;

use App\Models\Client;
use App\Models\ClientUser;
use App\Models\Invoice;
use App\Models\PaymentSubmission;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Illuminate\Testing\TestResponse;
use Tests\Concerns\CreatesClients;
use Tests\TestCase;

class InvitationTest extends TestCase
{
    use CreatesClients, RefreshDatabase;

    private function invite(Client $client, string $email = 'new@example.com', string $role = 'editor'): ClientUser
    {
        return ClientUser::create([
            'client_id' => $client->id,
            'email' => $email,
            'role' => $role,
            'status' => 'invited',
            'invitation_token' => Str::random(64),
            'invited_by' => $client->user_id,
            'invited_at' => now(),
        ]);
    }

    private function register(array $extra = []): TestResponse
    {
        return $this->post('/register', $extra + [
            'name' => 'New Person', 'email' => 'new@example.com', 'password' => 'password', 'password_confirmation' => 'password',
        ]);
    }

    public function test_an_invited_person_who_signs_up_joins_the_team(): void
    {
        [, $client] = $this->clientOnPlan();
        $invitation = $this->invite($client);

        $this->get("/register?invitation={$invitation->invitation_token}")->assertOk()
            ->assertInertia(fn ($page) => $page->where('invitedEmail', 'new@example.com')->where('invitedCompany', 'Acme Studio'));

        $this->register(['invitation' => $invitation->invitation_token])->assertRedirect('/dashboard');

        $user = User::where('email', 'new@example.com')->sole();
        $this->assertAuthenticatedAs($user);
        $this->assertSame($client->id, $user->client()->id);
        $this->assertSame('editor', $user->clientRole());
        $this->assertNotNull($user->email_verified_at);
        $this->assertSame(1, Client::count());
        $this->assertSame(0, Invoice::count());
        $this->assertSame('active', $invitation->fresh()->status);
        $this->assertNull($invitation->fresh()->invitation_token);

        $this->get('/dashboard')->assertOk();
        $this->get('/content')->assertOk();
    }

    public function test_following_the_link_first_also_works(): void
    {
        [, $client] = $this->clientOnPlan();
        $invitation = $this->invite($client);

        $this->post("/team/accept/{$invitation->invitation_token}")
            ->assertRedirect("/register?invitation={$invitation->invitation_token}");
        $this->register()->assertRedirect('/dashboard');

        $this->assertSame($client->id, User::where('email', 'new@example.com')->sole()->client()->id);
    }

    public function test_the_invitation_works_when_public_sign_up_is_closed(): void
    {
        config(['verbena.registration_enabled' => false]);
        [, $client] = $this->clientOnPlan();
        $invitation = $this->invite($client);

        $this->get('/register')->assertRedirect('/login');
        $this->get("/register?invitation={$invitation->invitation_token}")->assertOk();
        $this->register(['invitation' => $invitation->invitation_token])->assertRedirect('/dashboard');

        $this->post('/logout');
        $this->register(['email' => 'stranger@example.com', 'invitation' => 'made-up'])->assertRedirect('/login');
        $this->assertSame(0, User::where('email', 'stranger@example.com')->count());
    }

    public function test_the_invitation_is_only_for_its_own_email(): void
    {
        [, $client] = $this->clientOnPlan();
        $invitation = $this->invite($client);

        $this->register(['email' => 'other@example.com', 'invitation' => $invitation->invitation_token])
            ->assertSessionHasErrors('email');

        $this->assertSame(0, User::where('email', 'other@example.com')->count());
        $this->assertSame('invited', $invitation->fresh()->status);
    }

    public function test_an_expired_invitation_gives_an_ordinary_account(): void
    {
        [, $client] = $this->clientOnPlan();
        $invitation = $this->invite($client);
        $invitation->forceFill(['invited_at' => now()->subDays(8)])->save();

        $this->register(['invitation' => $invitation->invitation_token])->assertRedirect('/dashboard');

        $user = User::where('email', 'new@example.com')->sole();
        $this->assertSame('owner', $user->clientRole());
        $this->assertSame('invited', $invitation->fresh()->status);
    }

    public function test_an_existing_user_signs_in_and_lands_on_the_invitation(): void
    {
        [, $client] = $this->clientOnPlan();
        $member = User::factory()->create(['email' => 'new@example.com']);
        $invitation = $this->invite($client);

        $this->get("/login?invitation={$invitation->invitation_token}")->assertOk();
        $this->post('/login', ['email' => 'new@example.com', 'password' => 'password'])
            ->assertRedirect("/team/accept/{$invitation->invitation_token}");

        $this->post("/team/accept/{$invitation->invitation_token}")->assertRedirect('/dashboard');
        $this->assertSame($client->id, $member->fresh()->client()->id);
    }

    public function test_a_payment_is_only_approved_once(): void
    {
        [, $client] = $this->clientOnPlan();
        $invoice = Invoice::create(['client_id' => $client->id, 'invoice_number' => 'INV-1', 'amount' => 400, 'status' => 'unpaid', 'issued_at' => now()]);
        $submission = PaymentSubmission::create(['client_id' => $client->id, 'invoice_id' => $invoice->id, 'amount' => 400, 'currency' => 'USD', 'method' => 'wise', 'status' => 'pending']);
        $admin = $this->admin();

        $this->actingAs($admin)->post("/admin/payment-submissions/{$submission->id}/approve")->assertSessionHasNoErrors();
        $this->actingAs($admin)->post("/admin/payment-submissions/{$submission->id}/approve")->assertSessionHasErrors('error');
        $this->actingAs($admin)->post("/admin/payment-submissions/{$submission->id}/reject", ['reason' => 'x'])->assertSessionHasErrors('error');

        $this->assertSame('approved', $submission->fresh()->status);
        $this->assertSame('paid', $invoice->fresh()->status);
    }

    public function test_admin_filters_survive_odd_input(): void
    {
        $admin = $this->admin();

        foreach (['/admin/content?search[]=x&status[]=y&client_id[]=1', '/admin/payment-submissions?search[]=x', '/admin/testimonials?status[]=x', '/admin/referrals?status[]=x'] as $url) {
            $this->actingAs($admin)->get($url)->assertOk();
        }
    }
}
