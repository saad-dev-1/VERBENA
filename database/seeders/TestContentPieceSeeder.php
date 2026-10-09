<?php

namespace Database\Seeders;

use App\Models\Client;
use App\Models\ContentPiece;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class TestContentPieceSeeder extends Seeder
{
    public function run(): void
    {
        $client = Client::whereHas('user', function ($q) {
            $q->where('email', 'test@verbena.test');
        })->first();

        if (!$client) {
            $this->command->error('Test client not found. Run ClientSeeder first.');
            return;
        }

        $pieces = [
            [
                'type' => 'blog',
                'title' => 'How AI Is Transforming SaaS Customer Onboarding',
                'status' => 'published',
                'word_count' => 1420,
                'body' => <<<'MD'
## Why Onboarding Is the New Battleground

In 2026, SaaS companies don't compete on features. They compete on **time-to-value**. The faster a customer experiences your product's core benefit, the more likely they are to stay.

According to industry data, users who complete onboarding within the first 24 hours are 3x more likely to convert to paid plans.

## The Three Pillars of AI-Powered Onboarding

### 1. Personalized Welcome Flows

Static onboarding sequences are dead. AI analyzes user behavior, company size, and use case to build a dynamic welcome experience.

Example: A solo founder sees a different onboarding path than an enterprise team of 50.

### 2. In-Product Guidance

Instead of a 10-step tutorial, AI surfaces the *right* feature at the *right* moment. When a user struggles with a specific task, help appears inline — not in a separate help center.

### 3. Predictive Churn Detection

AI monitors user behavior in the first 7 days. If engagement drops below the success threshold, the system triggers a proactive intervention — a personalized email, a customer success check-in, or an in-app nudge.

## The Results

Companies implementing AI-driven onboarding report:
- **40% reduction** in time-to-value
- **25% increase** in activation rate
- **18% decrease** in first-month churn

## Where to Start

If you're building AI onboarding from scratch, focus on the highest-leverage moment: **the first session after signup**. That's where 80% of churn is decided.

Start there, measure obsessively, and expand.
MD,
                'created_at' => now()->subDays(2),
            ],
            [
                'type' => 'social',
                'title' => 'LinkedIn Post — Why Most SaaS Onboarding Fails',
                'status' => 'published',
                'word_count' => 180,
                'body' => <<<'MD'
Most SaaS onboarding fails in the first 10 minutes.

Not because the product is bad.
Not because the user isn't motivated.

But because companies optimize for **feature education** instead of **first value**.

The best onboarding doesn't teach. It shows.

Within 60 seconds, the user should:
→ Do something
→ See a result
→ Feel progress

Everything else is noise.

What's your onboarding time-to-value?
MD,
                'created_at' => now()->subDays(1),
            ],
        ];

        foreach ($pieces as $piece) {
            ContentPiece::updateOrCreate(
                [
                    'client_id' => $client->id,
                    'title' => $piece['title'],
                ],
                [
                    'client_id' => $client->id,
                    'type' => $piece['type'],
                    'title' => $piece['title'],
                    'slug' => Str::slug($piece['title']),
                    'body' => $piece['body'],
                    'word_count' => $piece['word_count'],
                    'status' => $piece['status'],
                    'is_public' => $piece['status'] === 'published',
                    'published_at' => $piece['status'] === 'published' ? $piece['created_at'] : null,
                    'ai_model' => 'gemini-3.8-flash',
                    'created_at' => $piece['created_at'],
                ]
            );
        }

        $this->command->info('✓ Test content pieces created for test@verbena.test');
    }
}