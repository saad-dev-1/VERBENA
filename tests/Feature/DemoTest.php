<?php

namespace Tests\Feature;

use App\Jobs\GenerateContentJob;
use App\Models\ContentPiece;
use App\Models\ContentRequest;
use App\Models\User;
use App\Services\DemoStore;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Queue;
use Tests\Concerns\CreatesClients;
use Tests\TestCase;

class DemoTest extends TestCase
{
    use CreatesClients, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config(['verbena.demo_enabled' => true]);
    }

    public function test_demo_sign_in_is_off_unless_enabled(): void
    {
        config(['verbena.demo_enabled' => false]);

        $this->post('/demo/client')->assertNotFound();
        $this->post('/demo/admin')->assertNotFound();
    }

    public function test_the_client_demo_signs_in_with_sample_data(): void
    {
        $this->post('/demo/client')->assertRedirect('/dashboard');

        $user = User::where('email', DemoStore::CLIENT_EMAIL)->sole();
        $this->assertAuthenticatedAs($user);
        $this->assertTrue($user->is_demo);
        $this->assertGreaterThanOrEqual(5, ContentPiece::where('client_id', $user->client()->id)->count());

        foreach (['/dashboard', '/content', '/requests', '/reports', '/billing', '/settings', '/support'] as $url) {
            $this->get($url)->assertOk();
        }
    }

    public function test_the_admin_demo_opens_the_admin_panel(): void
    {
        $this->post('/demo/admin')->assertRedirect('/admin/dashboard');

        $this->get('/admin/dashboard')->assertOk();
        $this->get('/admin/clients')->assertOk()->assertInertia(fn ($page) => $page->has('clients', 4));
    }

    public function test_demo_accounts_are_read_only(): void
    {
        $this->post('/demo/client');
        $user = User::where('email', DemoStore::CLIENT_EMAIL)->sole();
        $piece = ContentPiece::where('client_id', $user->client()->id)->where('status', 'review')->firstOrFail();

        $this->post('/settings/profile', ['name' => 'Changed', 'email' => 'x@example.com'])->assertSessionHas('error');
        $this->post("/content/{$piece->id}/approve")->assertSessionHas('error');
        $this->post('/billing/upgrade', ['plan' => 'starter'])->assertSessionHas('error');

        $this->assertSame('Maya Brooks', $user->fresh()->name);
        $this->assertSame('review', $piece->fresh()->status);

        $this->post('/demo/admin');
        $this->post('/admin/clients/'.$user->client()->id.'/impersonate')->assertSessionHas('error');
    }

    public function test_the_client_demo_can_still_ask_the_ai(): void
    {
        Queue::fake();
        $this->post('/demo/client');

        $this->post('/content/generate', ['type' => 'social', 'title' => 'Latte art', 'topic' => 'Three tips'])
            ->assertSessionHasNoErrors();

        Queue::assertPushed(GenerateContentJob::class);
    }

    public function test_demo_data_is_rebuilt_each_day(): void
    {
        $this->post('/demo/client');
        $client = User::where('email', DemoStore::CLIENT_EMAIL)->sole()->client();
        ContentRequest::create(['client_id' => $client->id, 'type' => 'blog', 'title' => 'Visitor', 'topic' => 'x', 'status' => 'completed', 'is_ai_generated' => true]);

        $this->travel(1)->days();
        $this->post('/demo/client');

        $fresh = User::where('email', DemoStore::CLIENT_EMAIL)->sole()->client();
        $this->assertTrue($fresh->created_at->isToday());
        $this->assertSame(0, ContentRequest::where('title', 'Visitor')->count());
        $this->assertSame(1, User::where('email', DemoStore::CLIENT_EMAIL)->count());
    }

    public function test_sign_up_can_be_closed(): void
    {
        config(['verbena.registration_enabled' => false]);

        $this->get('/register')->assertRedirect('/login');
        $this->post('/register', [
            'name' => 'X', 'email' => 'x@example.com', 'password' => 'password', 'password_confirmation' => 'password',
        ])->assertRedirect('/login');

        $this->assertSame(0, User::count());
    }
}
