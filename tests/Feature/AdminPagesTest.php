<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\CreatesClients;
use Tests\TestCase;

class AdminPagesTest extends TestCase
{
    use CreatesClients, RefreshDatabase;

    public function test_admin_pages_load(): void
    {
        $this->clientOnPlan('growth');
        $admin = $this->admin();

        foreach ([
            '/admin/dashboard', '/admin/clients', '/admin/content', '/admin/tickets', '/admin/messages',
            '/admin/payment-submissions', '/admin/testimonials', '/admin/case-studies', '/admin/case-studies/create',
            '/admin/referrals', '/admin/blog', '/admin/clients/export',
        ] as $url) {
            $this->actingAs($admin)->get($url)->assertOk();
        }
    }

    public function test_clients_cannot_open_the_admin_panel(): void
    {
        [$user] = $this->clientOnPlan();

        $this->actingAs($user)->get('/admin/dashboard')->assertForbidden();
    }
}
