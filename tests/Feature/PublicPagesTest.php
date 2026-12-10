<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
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
}
