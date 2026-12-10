<?php

namespace Tests\Feature;

use App\Services\AIContentService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Tests\Concerns\CreatesClients;
use Tests\TestCase;

class AIContentServiceTest extends TestCase
{
    use CreatesClients, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config([
            'services.gemini.key' => 'test-key',
            'services.gemini.models' => ['model-a', 'model-b'],
        ]);
    }

    private function reply(string $text): array
    {
        return ['candidates' => [['content' => ['parts' => [['text' => $text]]]]], 'usageMetadata' => ['totalTokenCount' => 42]];
    }

    public function test_key_goes_in_a_header_and_busy_models_are_skipped(): void
    {
        Http::fake([
            '*model-a*' => Http::response('busy', 503),
            '*model-b*' => Http::response($this->reply("# Real Title\n\nBody text here.")),
        ]);
        [, $client] = $this->clientOnPlan();

        $result = app(AIContentService::class)->generate($client, ['type' => 'blog', 'title' => 'Draft', 'topic' => 'SEO']);

        $this->assertSame('Real Title', $result['title']);
        $this->assertSame('Body text here.', $result['body']);
        $this->assertSame('model-b', $result['ai_model']);

        Http::assertSent(fn (Request $r) => $r->hasHeader('x-goog-api-key', 'test-key') && ! str_contains($r->url(), 'key='));
    }

    public function test_the_style_guide_text_is_sent_to_the_model(): void
    {
        Storage::fake('local');
        Http::fake(['*' => Http::response($this->reply('# T

B'))]);
        [, $client] = $this->clientOnPlan();
        Storage::disk('local')->put('brand-assets/guide.txt', 'Always call customers "folks".');
        $client->update(['style_guide_path' => 'brand-assets/guide.txt']);

        app(AIContentService::class)->generate($client, ['type' => 'social', 'title' => 'x', 'topic' => 'y']);

        Http::assertSent(fn (Request $r) => str_contains(json_encode($r->data()), 'Always call customers'));
    }

    public function test_errors_name_the_models_but_not_the_key(): void
    {
        Http::fake(['*' => Http::response('nope', 500)]);
        [, $client] = $this->clientOnPlan();

        try {
            app(AIContentService::class)->generate($client, ['type' => 'blog', 'title' => 'x', 'topic' => 'y']);
            $this->fail('Expected an exception.');
        } catch (\RuntimeException $e) {
            $this->assertStringContainsString('model-a: HTTP 500', $e->getMessage());
            $this->assertStringNotContainsString('test-key', $e->getMessage());
        }
    }
}
