<?php

namespace Database\Seeders;

use App\Models\Client;
use App\Models\ContentPiece;
use App\Models\Invoice;
use App\Models\Subscription;
use App\Models\User;
use Illuminate\Database\Seeder;

class ClientSeeder extends Seeder
{
    public function run(): void
    {
        // These accounts use a password printed in this file.
        abort_if(app()->isProduction(), 403, 'The sample accounts are for local development only.');

        $user = User::where('email', 'test@verbena.test')->first();
        if (!$user) {
            return;
        }

        $client = Client::create([
            'user_id' => $user->id,
            'company_name' => 'TechFlow SaaS',
            'website' => 'https://techflow.io',
            'industry' => 'SaaS',
            'brand_tone' => 'Professional',
            'brand_keywords' => 'SaaS, productivity, workflow automation',
            'brand_avoid_words' => 'cheap, basic, simple',
            'company_description' => 'We build workflow automation tools for growing SaaS teams.',
            'status' => 'active',
        ]);

        Subscription::create([
            'client_id' => $client->id,
            'plan' => 'growth',
            'price' => 800,
            'status' => 'active',
            'starts_at' => now()->subMonths(3),
            'renews_at' => now()->addMonth(),
        ]);

        // Sample invoices (last 4 months, all paid)
        for ($i = 3; $i >= 0; $i--) {
            $date = now()->subMonths($i);
            Invoice::create([
                'client_id' => $client->id,
                'invoice_number' => 'INV-' . $date->format('Y-m') . '-' . str_pad($client->id, 3, '0', STR_PAD_LEFT),
                'amount' => 800,
                'status' => 'paid',
                'issued_at' => $date,
                'paid_at' => $date->copy()->addDays(2),
            ]);
        }

        // Sample content pieces
        $items = [
            ['blog', 'How AI is reshaping content marketing in 2026', 'published', 1840],
            ['blog', '5 SEO mistakes killing your rankings', 'review', 1650],
            ['social', 'LinkedIn post — weekly insights', 'published', 120],
            ['email', 'October newsletter draft', 'approved', 480],
            ['blog', 'The future of content automation', 'draft', 2100],
            ['social', 'Instagram carousel — 5 tips', 'published', 200],
            ['blog', 'Why your blog isn\'t converting', 'published', 1950],
            ['email', 'Welcome email sequence', 'review', 620],
        ];

        foreach ($items as $index => $item) {
            $slug = null;
            if ($item[2] === 'published') {
                $slug = \Illuminate\Support\Str::slug($item[1]) . '-' . ($index + 1);
            }

            ContentPiece::create([
                'client_id' => $client->id,
                'type' => $item[0],
                'title' => $item[1],
                'slug' => $slug,
                'body' => "## Introduction\n\nThis is sample content body for: {$item[1]}.\n\n## Key Points\n\n- Point one about the topic\n- Point two with more detail\n- Point three concluding the thought\n\n## Conclusion\n\nThis content is a placeholder for demonstration purposes.",
                'word_count' => $item[3],
                'status' => $item[2],
                'is_public' => $item[2] === 'published',
                'published_at' => $item[2] === 'published' ? now()->subDays($index + 1) : null,
            ]);
        }
    }
}