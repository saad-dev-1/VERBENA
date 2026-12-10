<?php

namespace Tests\Feature;

use App\Models\ContentPiece;
use App\Models\ContentRequest;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\CreatesClients;
use Tests\TestCase;

class ClientPagesTest extends TestCase
{
    use CreatesClients, RefreshDatabase;

    public function test_client_pages_load(): void
    {
        [$user, $client] = $this->clientOnPlan('growth');
        ContentPiece::create(['client_id' => $client->id, 'type' => 'blog', 'title' => 'Hello', 'body' => 'Body', 'word_count' => 1, 'status' => 'published']);

        foreach (['/dashboard', '/content', '/content/create', '/requests', '/reports', '/billing', '/settings', '/team', '/support', '/referrals'] as $url) {
            $this->actingAs($user)->get($url)->assertOk();
        }

        $this->actingAs($user)->get('/dashboard')->assertInertia(fn ($page) => $page
            ->where('stats.delivered', 1)
            ->where('planLimits.emails', 2));
    }

    public function test_clients_cannot_open_each_others_content(): void
    {
        [$owner, $client] = $this->clientOnPlan();
        [$stranger] = $this->clientOnPlan();

        $piece = ContentPiece::create(['client_id' => $client->id, 'type' => 'blog', 'title' => 'Mine', 'body' => 'x', 'word_count' => 1, 'status' => 'review']);
        $request = ContentRequest::create(['client_id' => $client->id, 'type' => 'blog', 'title' => 'Mine', 'topic' => 'x', 'status' => 'completed']);

        $this->actingAs($owner)->get("/content/{$piece->id}")->assertOk();
        $this->actingAs($owner)->get("/requests/{$request->id}/status")->assertOk()->assertJson(['status' => 'completed']);

        $this->actingAs($stranger)->get("/content/{$piece->id}")->assertForbidden();
        $this->actingAs($stranger)->get("/requests/{$request->id}")->assertForbidden();
    }

    public function test_published_content_is_public_and_drafts_are_not(): void
    {
        [, $client] = $this->clientOnPlan();
        ContentPiece::create(['client_id' => $client->id, 'type' => 'blog', 'title' => 'Live', 'body' => '<script>alert(1)</script>', 'word_count' => 1, 'status' => 'published', 'is_public' => true, 'slug' => 'live-1']);
        ContentPiece::create(['client_id' => $client->id, 'type' => 'blog', 'title' => 'Draft', 'body' => 'x', 'word_count' => 1, 'status' => 'review', 'slug' => 'draft-1']);

        $this->get('/p/live-1')->assertOk();
        $this->get('/p/draft-1')->assertNotFound();
        $this->get('/sitemap.xml')->assertOk()->assertSee('/p/live-1', false)->assertDontSee('draft-1');
    }
}
