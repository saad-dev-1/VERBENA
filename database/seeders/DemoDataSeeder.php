<?php

namespace Database\Seeders;

use App\Models\CaseStudy;
use App\Models\Client;
use App\Models\Referral;
use App\Models\Subscription;
use App\Models\Testimonial;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Hash;

class DemoDataSeeder extends Seeder
{
    public function run(): void
    {
        // These accounts use a password printed in this file.
        abort_if(app()->isProduction(), 403, 'The sample accounts are for local development only.');

        $this->command->info('🌱 Seeding demo data...');

        $admin = User::where('is_admin', true)->first();

        if (!$admin) {
            $this->command->error('❌ Admin user not found. Create one first.');
            return;
        }

        // ============================================
        // 1. DEMO CLIENTS (with users)
        // ============================================
        $clientsData = [
            [
                'user' => ['name' => 'Sarah Chen', 'email' => 'sarah@flowdesk.io'],
                'client' => [
                    'company_name' => 'FlowDesk',
                    'industry' => 'SaaS',
                    'website' => 'https://flowdesk.io',
                    'brand_tone' => 'Professional',
                    'status' => 'active',
                ],
            ],
            [
                'user' => ['name' => 'Ahmed Hassan', 'email' => 'ahmed@veritasanalytics.com'],
                'client' => [
                    'company_name' => 'Veritas Analytics',
                    'industry' => 'Data & Analytics',
                    'website' => 'https://veritasanalytics.com',
                    'brand_tone' => 'Authoritative',
                    'status' => 'active',
                ],
            ],
            [
                'user' => ['name' => 'Jessica Park', 'email' => 'jessica@northwindlabs.com'],
                'client' => [
                    'company_name' => 'Northwind Labs',
                    'industry' => 'B2B Services',
                    'website' => 'https://northwindlabs.com',
                    'brand_tone' => 'Friendly',
                    'status' => 'active',
                ],
            ],
            [
                'user' => ['name' => 'Raj Patel', 'email' => 'raj@stackforms.com'],
                'client' => [
                    'company_name' => 'StackForms',
                    'industry' => 'SaaS',
                    'website' => 'https://stackforms.com',
                    'brand_tone' => 'Casual',
                    'status' => 'active',
                ],
            ],
            [
                'user' => ['name' => 'Emma Wright', 'email' => 'emma@beaconcrm.com'],
                'client' => [
                    'company_name' => 'Beacon CRM',
                    'industry' => 'CRM / Sales',
                    'website' => 'https://beaconcrm.com',
                    'brand_tone' => 'Professional',
                    'status' => 'active',
                ],
            ],
        ];

        $demoClients = [];

        foreach ($clientsData as $data) {
            $user = User::firstOrCreate(
                ['email' => $data['user']['email']],
                [
                    'name' => $data['user']['name'],
                    'password' => Hash::make('password123'),
                    'email_verified_at' => now(),
                ]
            );

            $client = Client::firstOrCreate(
                ['company_name' => $data['client']['company_name']],
                array_merge($data['client'], [
                    'user_id' => $user->id,
                    'referral_code' => Client::generateReferralCode(),
                ])
            );

            // Give them a subscription so they look active
            Subscription::firstOrCreate(
                ['client_id' => $client->id],
                [
                    'plan' => 'growth',
                    'price' => 800,
                    'status' => 'active',
                    'starts_at' => now()->subMonths(3),
                    'renews_at' => now()->addMonth(),
                ]
            );

            $demoClients[] = $client;
        }

        $this->command->info('✅ 5 demo clients created');

        // ============================================
        // 2. TESTIMONIALS
        // ============================================
        $testimonialsData = [
            [
                'client_idx' => 0,
                'author_name' => 'Sarah Chen',
                'author_role' => 'Founder & CEO',
                'company_name' => 'FlowDesk',
                'rating' => 5,
                'content' => 'We went from publishing 2 blogs a month to 8 — and our organic traffic tripled in 90 days. Verbena feels like having an in-house content team without the overhead.',
            ],
            [
                'client_idx' => 1,
                'author_name' => 'Ahmed Hassan',
                'author_role' => 'CMO',
                'company_name' => 'Veritas Analytics',
                'rating' => 5,
                'content' => 'I was skeptical about AI content, but Verbena\'s human review layer makes all the difference. Our LinkedIn engagement is up 4x since we started — and the quality is consistent every single week.',
            ],
            [
                'client_idx' => 2,
                'author_name' => 'Jessica Park',
                'author_role' => 'Marketing Lead',
                'company_name' => 'Northwind Labs',
                'rating' => 5,
                'content' => 'The best part? We stopped chasing freelancers. Verbena delivers consistent, on-brand content every week — no more babysitting, no more missed deadlines. Just results.',
            ],
            [
                'client_idx' => 3,
                'author_name' => 'Raj Patel',
                'author_role' => 'Co-Founder',
                'company_name' => 'StackForms',
                'rating' => 5,
                'content' => 'We tried Jasper and Copy.ai first. Both felt like toys compared to Verbena. This is what a modern content studio should actually look like — fast, focused, and genuinely high quality.',
            ],
            [
                'client_idx' => 4,
                'author_name' => 'Emma Wright',
                'author_role' => 'Head of Growth',
                'company_name' => 'Beacon CRM',
                'rating' => 5,
                'content' => 'Our blog went from 0 to 42 top-10 keyword rankings in four months. The content doesn\'t just read well — it ranks. For a bootstrapped team, that\'s a game-changer.',
            ],
        ];

        foreach ($testimonialsData as $t) {
            Testimonial::firstOrCreate(
                [
                    'client_id' => $demoClients[$t['client_idx']]->id,
                    'content' => $t['content'],
                ],
                [
                    'user_id' => $demoClients[$t['client_idx']]->user_id,
                    'author_name' => $t['author_name'],
                    'author_role' => $t['author_role'],
                    'company_name' => $t['company_name'],
                    'rating' => $t['rating'],
                    'status' => 'approved',
                    'is_featured' => true,
                    'reviewed_by' => $admin->id,
                    'reviewed_at' => now(),
                ]
            );
        }

        $this->command->info('✅ 5 testimonials created (approved + featured)');

        // ============================================
        // 3. CASE STUDIES
        // ============================================
        $caseStudiesData = [
            [
                'title' => 'How FlowDesk tripled organic traffic in 90 days',
                'industry' => 'SaaS',
                'excerpt' => 'We helped FlowDesk scale from 500 to 15,000 monthly visitors — a 30x increase — with a content engine that runs on autopilot.',
                'results' => [
                    ['label' => 'Traffic', 'value' => '+240%'],
                    ['label' => 'Cost per lead', 'value' => '$180 → $22'],
                    ['label' => 'Pipeline', 'value' => '$340K'],
                    ['label' => 'Top-10 rankings', 'value' => '42'],
                ],
                'body' => <<<'MD'
## The Challenge

FlowDesk SaaS was struggling to get organic traffic. Their blog had 12 posts published over 18 months with zero SEO strategy. Monthly visitors sat at 500, mostly from existing customers. Every new lead cost them $180 in paid ads.

They needed a content engine that could rank for high-intent keywords, publish consistently without hiring a team, and match their technical brand voice.

## Our Approach

We started with a 90-day content sprint. First week, we ran a full audit of their competitors and mapped 40 target keywords across three intent tiers — awareness, consideration, and decision.

We built a content calendar focused on the top 8 money keywords. Our AI writers drafted each post. A human editor ensured every draft matched FlowDesk's technical yet approachable brand voice.

## The Results

Within 90 days:

- Organic traffic grew from 500 to 15,000 monthly visitors
- 42 keyword rankings in Google's top 10
- Cost per lead dropped from $180 to $22
- Blog-sourced pipeline crossed $340,000 in the quarter

The client now runs on autopilot — 8 posts a month, every month, no interruptions.

## What Made It Work

Three factors mattered most: consistency, keyword discipline, and voice matching. We didn't chase viral content. We built a compounding asset that gets stronger every month.
MD,
            ],
            [
                'title' => 'How Northwind Labs scaled content from 4 to 20 pieces per month without hiring',
                'industry' => 'B2B Services',
                'excerpt' => 'A growing B2B consultancy needed 5x the content output without adding headcount. Verbena made it possible in under 60 days.',
                'results' => [
                    ['label' => 'Output', 'value' => '5x increase'],
                    ['label' => 'Cost per piece', 'value' => '-60%'],
                    ['label' => 'LinkedIn followers', 'value' => '+8,400'],
                    ['label' => 'Inbound leads', 'value' => '+180%'],
                ],
                'body' => <<<'MD'
## The Challenge

Northwind Labs is a B2B consultancy that was growing fast — but their content couldn't keep up. They published 4 pieces a month on a good month. Their LinkedIn audience was small. Inbound leads were flat.

Hiring writers was expensive and unpredictable. Freelancers disappeared mid-project. Agency quotes came back at $8,000+ per month for the same output they needed.

## Our Approach

We rebuilt their content engine from scratch. First, we defined three content pillars: industry insights, customer stories, and tactical playbooks. Each pillar had its own tone rules and target keywords.

Then we set up a repeatable production pipeline — AI drafts, human review, weekly delivery. Their team's only job was to approve or request changes. Nothing else.

## The Results

In under 60 days:

- Monthly output grew from 4 pieces to 20
- Cost per piece dropped by 60%
- LinkedIn followers grew by 8,400
- Inbound leads increased 180%

Their CEO now uses content as a competitive advantage — not a monthly headache.

## What Made It Work

The secret wasn't more volume. It was removing friction from every step. Approvals took minutes, not days. Feedback loops closed within hours. The engine ran itself.
MD,
            ],
        ];

        foreach ($caseStudiesData as $cs) {
            CaseStudy::firstOrCreate(
                ['slug' => CaseStudy::generateSlug($cs['title'])],
                [
                    'title' => $cs['title'],
                    'industry' => $cs['industry'],
                    'excerpt' => $cs['excerpt'],
                    'body' => $cs['body'],
                    'results' => $cs['results'],
                    'status' => 'published',
                    'is_featured' => true,
                    'published_at' => now()->subDays(rand(5, 30)),
                ]
            );
        }

        $this->command->info('✅ 2 case studies created (published + featured)');

        // ============================================
        // 4. REFERRALS (from a demo client)
        // ============================================
        $referrer = Client::where('company_name', 'FlowDesk')->first();

        if ($referrer) {
            // Referral 1: Approved, commission earned
            $ref1 = Referral::firstOrCreate(
                [
                    'referrer_client_id' => $referrer->id,
                    'referred_client_id' => $demoClients[2]->id, // Northwind Labs
                ],
                [
                    'referred_email' => $demoClients[2]->user->email,
                    'code' => $referrer->referral_code,
                    'commission_rate' => 20.00,
                    'commission_months' => 3,
                    'total_earned' => 480.00,
                    'total_paid' => 480.00,
                    'first_payment_at' => now()->subDays(45),
                    'expires_at' => now()->addMonths(2),
                    'status' => 'active',
                ]
            );

            // Referral 2: Active, pending balance
            $ref2 = Referral::firstOrCreate(
                [
                    'referrer_client_id' => $referrer->id,
                    'referred_client_id' => $demoClients[3]->id, // StackForms
                ],
                [
                    'referred_email' => $demoClients[3]->user->email,
                    'code' => $referrer->referral_code,
                    'commission_rate' => 20.00,
                    'commission_months' => 3,
                    'total_earned' => 320.00,
                    'total_paid' => 0.00,
                    'first_payment_at' => now()->subDays(20),
                    'expires_at' => now()->addMonths(2)->addDays(10),
                    'status' => 'active',
                ]
            );

            // Referral 3: Pending
            $ref3 = Referral::firstOrCreate(
                [
                    'referrer_client_id' => $referrer->id,
                    'referred_client_id' => $demoClients[4]->id, // Beacon CRM
                ],
                [
                    'referred_email' => $demoClients[4]->user->email,
                    'code' => $referrer->referral_code,
                    'commission_rate' => 20.00,
                    'commission_months' => 3,
                    'total_earned' => 0.00,
                    'total_paid' => 0.00,
                    'status' => 'pending',
                ]
            );

            $this->command->info('✅ 3 referrals created');
        }

        // ============================================
        // 5. CLEAR CACHES
        // ============================================
        Cache::forget('home.testimonials');
        Cache::forget('home.case_studies');
        Cache::forget('case_studies.list');

        $this->command->info('🗑️  Caches cleared');
        $this->command->info('✨ Demo data seeded successfully!');
        $this->command->info('');
        $this->command->info('Login credentials for demo clients:');
        $this->command->info('  sarah@flowdesk.io     / password123');
        $this->command->info('  ahmed@veritasanalytics.com / password123');
        $this->command->info('  jessica@northwindlabs.com / password123');
        $this->command->info('  raj@stackforms.com    / password123');
        $this->command->info('  emma@beaconcrm.com    / password123');
    }
}