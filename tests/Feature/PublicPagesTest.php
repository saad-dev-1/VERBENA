<?php

namespace Tests\Feature;

use App\Services\DemoStore;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Tests\TestCase;

class PublicPagesTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_pages_load(): void
    {
        foreach (['/', '/pricing', '/services', '/about', '/contact', '/blog', '/sitemap.xml'] as $url) {
            $this->get($url)->assertOk();
        }
    }

    /**
     * The real cache stores serialize values and refuse to rebuild objects,
     * so cached pages must hold plain arrays. Load each page twice.
     */
    public function test_cached_pages_still_work_from_a_real_cache(): void
    {
        config(['cache.default' => 'file']);
        Cache::flush();
        app(DemoStore::class)->rebuild();

        foreach (['/', '/case-studies', '/case-studies/lumen-coffee-roasters'] as $url) {
            $this->get($url)->assertOk();
            $this->get($url)->assertOk();
        }

        $this->get('/case-studies')->assertInertia(fn ($page) => $page->has('caseStudies', 3));
        $this->get('/')->assertInertia(fn ($page) => $page->has('testimonials', 3)->has('featuredCaseStudies', 3));

        Cache::flush();
    }
}
