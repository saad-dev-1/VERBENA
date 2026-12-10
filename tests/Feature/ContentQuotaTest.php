<?php

namespace Tests\Feature;

use App\Jobs\GenerateContentJob;
use App\Models\ContentRequest;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Queue;
use Tests\Concerns\CreatesClients;
use Tests\TestCase;

class ContentQuotaTest extends TestCase
{
    use CreatesClients, RefreshDatabase;

    private function request(string $type = 'blog'): array
    {
        return ['type' => $type, 'title' => 'Ten SEO tips', 'topic' => 'Simple SEO wins for small shops'];
    }

    public function test_generation_stops_at_the_monthly_plan_limit(): void
    {
        Queue::fake();
        [$user] = $this->clientOnPlan('starter'); // 2 blog posts a month

        $this->actingAs($user)->post('/content/generate', $this->request())->assertSessionHasNoErrors();
        $this->actingAs($user)->post('/content/generate', $this->request())->assertSessionHasNoErrors();
        $this->actingAs($user)->post('/content/generate', $this->request())->assertSessionHasErrors('type');

        Queue::assertPushed(GenerateContentJob::class, 2);
        $this->assertSame(2, ContentRequest::where('is_ai_generated', true)->count());
    }

    public function test_types_outside_the_plan_are_refused(): void
    {
        Queue::fake();
        [$user] = $this->clientOnPlan('starter'); // no emails

        $this->actingAs($user)->post('/content/generate', $this->request('email'))->assertSessionHasErrors('type');

        Queue::assertNothingPushed();
    }

    public function test_failed_and_last_month_requests_do_not_count(): void
    {
        Queue::fake();
        [$user, $client] = $this->clientOnPlan('starter');

        $base = ['client_id' => $client->id, 'type' => 'blog', 'title' => 'x', 'topic' => 'x', 'is_ai_generated' => true];
        ContentRequest::create($base + ['status' => 'failed']);
        $old = ContentRequest::create($base + ['status' => 'completed']);
        $old->forceFill(['created_at' => now()->subMonthNoOverflow()->startOfMonth()])->save();

        $this->actingAs($user)->post('/content/generate', $this->request())->assertSessionHasNoErrors();
        $this->actingAs($user)->post('/content/generate', $this->request())->assertSessionHasNoErrors();
    }

    public function test_create_page_shows_what_is_left(): void
    {
        [$user] = $this->clientOnPlan('starter');

        $this->actingAs($user)->get('/content/create')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->where('usage.types.blog.limit', 2)->where('usage.types.blog.used', 0));
    }
}
