<?php

namespace App\Services;

use App\Models\CaseStudy;
use App\Models\Client;
use App\Models\ContactMessage;
use App\Models\ContentPiece;
use App\Models\ContentRequest;
use App\Models\Invoice;
use App\Models\PaymentSubmission;
use App\Models\Subscription;
use App\Models\SupportTicket;
use App\Models\Testimonial;
use App\Models\TicketReply;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * The live demo's sample agency: one client account visitors can sign in
 * to, an admin account, and a few more clients so the admin panel has
 * something to show. Every name and address is made up.
 *
 * The data is rebuilt once a day, which also clears what visitors
 * generated, so the demo starts fresh and the AI allowance resets.
 */
class DemoStore
{
    public const CLIENT_EMAIL = 'demo@verbena.demo';

    public const ADMIN_EMAIL = 'demo-admin@verbena.demo';

    private const CASE_STUDY_SLUGS = ['lumen-coffee-roasters', 'northfield-fitness', 'harbor-legal'];

    public function clientUser(): User
    {
        return $this->demoUser(self::CLIENT_EMAIL, 'Maya Brooks', false);
    }

    public function adminUser(): User
    {
        return $this->demoUser(self::ADMIN_EMAIL, 'Demo Admin', true);
    }

    public function refreshIfStale(): void
    {
        $client = $this->clientUser()->client();
        if ($client && $client->created_at?->isToday()) {
            return;
        }

        Cache::lock('verbena-demo-refresh', 60)->block(30, function () {
            $client = $this->clientUser()->client();
            if (! $client || ! $client->created_at?->isToday()) {
                $this->rebuild();
            }
        });
    }

    public function rebuild(): void
    {
        DB::transaction(function () {
            $owner = $this->clientUser();
            $admin = $this->adminUser();

            // Clients cascade to their content, requests, invoices, tickets and testimonials.
            Client::whereIn('user_id', User::where('is_demo', true)->pluck('id'))->delete();
            User::where('is_demo', true)->whereNotIn('id', [$owner->id, $admin->id])->delete();
            ContactMessage::where('email', 'like', '%'.ContactMessage::SAMPLE_DOMAIN)->delete();
            CaseStudy::whereIn('slug', self::CASE_STUDY_SLUGS)->delete();

            $lumen = $this->makeClient($owner, [
                'company_name' => 'Lumen Coffee Roasters',
                'industry' => 'Food & Beverage',
                'website' => 'https://lumen-coffee.example',
                'brand_tone' => 'Friendly',
                'brand_keywords' => 'single origin, small batch, fresh roasted, brew guide',
                'brand_avoid_words' => 'cheap, instant',
                'company_description' => 'A small-batch roastery that ships beans within 48 hours of roasting.',
                'brand_colors' => ['#3B2A20', '#E8C07D', '#F6F1EA'],
            ], 'premium', 4);

            $this->addContent($lumen);
            $this->addTicket($lumen, $owner, $admin);

            // An upgrade-style invoice waiting for the admin to check the proof.
            $unpaid = $this->invoice($lumen, (int) config('verbena.plans.premium.price'), now()->subDays(2), 'unpaid');
            PaymentSubmission::create([
                'client_id' => $lumen->id,
                'invoice_id' => $unpaid->id,
                'amount' => (int) config('verbena.plans.premium.price'),
                'currency' => 'PKR',
                'method' => 'bank_transfer',
                'reference_number' => 'MZN-48213907',
                'client_notes' => 'Paid from our business account this morning.',
                'status' => 'pending',
            ]);

            $others = [
                ['Northfield Fitness', 'Health & Fitness', 'Energetic', 'growth', 'jordan@northfield-fitness.demo', 'Jordan Ellis'],
                ['Harbor Legal', 'Legal Services', 'Authoritative', 'starter', 'priya@harbor-legal.demo', 'Priya Nair'],
                ['Pixel Pine Studio', 'Design Agency', 'Playful', 'growth', 'sam@pixelpine.demo', 'Sam Okafor'],
            ];

            foreach ($others as $i => [$company, $industry, $tone, $plan, $email, $name]) {
                $user = $this->demoUser($email, $name, false);
                $client = $this->makeClient($user, [
                    'company_name' => $company,
                    'industry' => $industry,
                    'brand_tone' => $tone,
                ], $plan, 3 - $i);

                foreach (['blog', 'social', 'social'] as $j => $type) {
                    $this->piece($client, $type, "{$company}: ".['Spring update', 'Weekly tip', 'Client spotlight'][$j], $this->genericBody($company), ['published', 'approved', 'review'][$j], now()->subDays(3 + $i * 4 + $j));
                }

                Testimonial::create([
                    'client_id' => $client->id,
                    'user_id' => $user->id,
                    'content' => [
                        'We used to spend every Monday writing posts. Now we review drafts over coffee and approve them in minutes.',
                        'The drafts follow our tone closely, and the approval flow keeps our partners in the loop.',
                        'Having the brief, the draft and the published link in one place made our content calendar finally stick.',
                    ][$i],
                    'rating' => 5,
                    'author_name' => $name,
                    'author_role' => ['Owner', 'Managing Partner', 'Creative Director'][$i],
                    'company_name' => $company,
                    'status' => 'approved',
                    'is_featured' => $i === 0,
                    'reviewed_by' => $admin->id,
                    'reviewed_at' => now()->subDays(5),
                ]);
            }

            $this->addCaseStudies($lumen);
            $this->addMessages();
        });

        Cache::forget('home.testimonials');
        Cache::forget('home.case_studies');
        Cache::forget('case_studies.list');
        foreach (self::CASE_STUDY_SLUGS as $slug) {
            Cache::forget("case_study.{$slug}");
        }
    }

    private function demoUser(string $email, string $name, bool $admin): User
    {
        $user = User::firstOrNew(['email' => $email]);

        if (! $user->exists) {
            $user->forceFill([
                'name' => $name,
                // Nobody signs in with a password: the demo buttons log in directly.
                'password' => Hash::make(Str::random(40)),
                'email_verified_at' => now(),
                'notification_preferences' => array_fill_keys(array_keys(User::DEFAULT_NOTIFICATIONS), false),
                'onboarding_completed_at' => now(),
                'welcome_modal_seen' => true,
            ]);
        }

        $user->forceFill(['is_admin' => $admin, 'is_demo' => true])->save();

        return $user;
    }

    private function makeClient(User $owner, array $attributes, string $plan, int $paidMonths): Client
    {
        $client = Client::create($attributes + ['user_id' => $owner->id, 'status' => 'active']);
        $price = (int) config("verbena.plans.{$plan}.price");

        Subscription::create([
            'client_id' => $client->id,
            'plan' => $plan,
            'price' => $price,
            'status' => 'active',
            'starts_at' => now()->subMonths($paidMonths),
            'renews_at' => now()->addDays(12),
        ]);

        for ($m = $paidMonths; $m >= 1; $m--) {
            $this->invoice($client, $price, now()->subMonthsNoOverflow($m), 'paid');
        }

        return $client;
    }

    private function invoice(Client $client, int $amount, Carbon $issued, string $status): Invoice
    {
        return Invoice::create([
            'client_id' => $client->id,
            'invoice_number' => 'INV-'.$issued->format('Y-m').'-'.str_pad((string) $client->id, 3, '0', STR_PAD_LEFT).'-'.Str::upper(Str::random(3)),
            'amount' => $amount,
            'status' => $status,
            'issued_at' => $issued,
            'paid_at' => $status === 'paid' ? $issued->copy()->addDays(2) : null,
        ]);
    }

    private function piece(Client $client, string $type, string $title, string $body, string $status, Carbon $at): ContentPiece
    {
        $piece = new ContentPiece([
            'client_id' => $client->id,
            'type' => $type,
            'title' => $title,
            'body' => $body,
            'word_count' => str_word_count($body),
            'status' => $status,
            'ai_model' => 'gemini-3.8-flash',
            'is_public' => $status === 'published',
            'published_at' => $status === 'published' ? $at->copy()->addDay() : null,
        ]);
        $piece->created_at = $at;
        $piece->updated_at = $at;
        $piece->save();

        if ($status === 'published') {
            $piece->update(['slug' => ContentPiece::generateSlug($title, $piece->id)]);
        }

        $request = new ContentRequest([
            'client_id' => $client->id,
            'type' => $type,
            'title' => $title,
            'topic' => $title,
            'priority' => 'normal',
            'status' => 'completed',
            'content_piece_id' => $piece->id,
        ]);
        $request->created_at = $at;
        $request->updated_at = $at;
        $request->save();

        return $piece;
    }

    private function addContent(Client $client): void
    {
        $this->piece($client, 'blog', 'How to Brew Better Coffee at Home: A Beginner\'s Guide', <<<'MD'
Great coffee at home comes down to four things: fresh beans, the right grind, clean water and a little patience. You do not need an expensive machine to get there.

## Start With Fresh Beans

Coffee is at its best between 4 and 21 days after roasting. Look for a **roast date** on the bag, not a best-before date, and buy in amounts you will finish within three weeks.

## Grind Just Before You Brew

Ground coffee loses most of its aroma within an hour. A simple burr grinder is the single best upgrade you can make.

- **Coarse** for French press
- **Medium** for drip and pour-over
- **Fine** for espresso

## Get the Ratio Right

A good starting point is **1 gram of coffee to 16 grams of water**. Weigh both for a week and you will taste the difference.

## Mind the Water

Use filtered water just off the boil, around 93°C. Water that is too hot pulls out bitter flavours; too cool leaves the cup sour.

---

Brewing is a habit, not a hobby you need to master overnight. Change one thing at a time and keep notes on what you like.
MD, 'published', now()->subDays(20));

        $this->piece($client, 'blog', 'Single Origin vs Blends: Which Should You Choose?', <<<'MD'
Walk into any roastery and you will see two kinds of bags: single origins and blends. Neither is better. They simply do different jobs.

## What Single Origin Means

A single origin comes from one country, region or even one farm. It tastes of that place: bright and fruity from Ethiopia, chocolatey from Brazil, juicy from Kenya.

## Why Roasters Blend

Blends combine beans to build a **consistent, balanced cup** that tastes the same all year. They are often the better choice for milk drinks.

## How to Choose

1. Drink it black and like to explore? Try a single origin.
2. Love flat whites and lattes? Start with a blend.
3. Not sure? Order a sampler and taste side by side.

The best coffee is the one you look forward to every morning.
MD, 'approved', now()->subDays(9));

        $this->piece($client, 'social', 'New Ethiopian Harvest Is Here', <<<'MD'
Our new Ethiopia Guji has landed, and it tastes like blueberries and jasmine. ☕

Roasted in small batches every Tuesday and shipped within 48 hours.

**Limited to 200 bags.** Link in bio.

#singleorigin #freshroasted #coffeelovers
MD, 'published', now()->subDays(6));

        $this->piece($client, 'social', 'Three Pour-Over Mistakes to Avoid', <<<'MD'
Three pour-over mistakes we see all the time:

1. Grinding too fine, so the water stalls
2. Skipping the 30-second bloom
3. Pouring straight onto the filter paper

Fix these and your next cup will taste noticeably sweeter. Save this for your next brew. ✨
MD, 'review', now()->subDays(2));

        $this->piece($client, 'email', 'Your Monthly Roast Is On Its Way', <<<'MD'
Hi there,

Your Lumen subscription box has been roasted and is on its way. This month you will find our **Colombia Huila**, with notes of caramel, red apple and cocoa.

## Brewing Tip of the Month

Try it as a pour-over at a 1:15 ratio for a slightly richer cup.

## Coming Next Month

A washed Rwandan coffee we have been waiting all year for.

Happy brewing,
The Lumen Team
MD, 'review', now()->subDay());

        // A request the AI is still writing.
        ContentRequest::create([
            'client_id' => $client->id,
            'type' => 'blog',
            'title' => 'Cold Brew Guide for Summer',
            'topic' => 'Step-by-step cold brew at home, with ratios and storage tips',
            'priority' => 'high',
            'status' => 'pending',
        ]);
    }

    private function genericBody(string $company): string
    {
        return <<<MD
At {$company}, we believe the best work starts with listening. This month we spoke with a dozen customers about what they need from us next.

## What We Heard

- Clearer pricing, explained in plain words
- Faster replies to questions
- More practical tips, fewer sales messages

## What Changes Next

We are publishing a short guide every week and answering every message within one working day.

Thank you for helping us improve.
MD;
    }

    private function addTicket(Client $client, User $owner, User $admin): void
    {
        $ticket = SupportTicket::create([
            'client_id' => $client->id,
            'subject' => 'Can posts mention our weekend pop-up?',
            'message' => 'We run a pop-up stall most Saturdays. Can the social posts mention it automatically?',
            'status' => 'in_progress',
            'priority' => 'normal',
            'last_reply_at' => now()->subHours(5),
        ]);

        TicketReply::create([
            'support_ticket_id' => $ticket->id,
            'user_id' => $admin->id,
            'message' => 'Yes. Add "Saturday pop-up at Riverside Market" to your brand keywords in Settings, and new social drafts will work it in where it fits.',
            'is_admin' => true,
        ]);
    }

    private function addCaseStudies(Client $lumen): void
    {
        CaseStudy::create([
            'client_id' => $lumen->id,
            'title' => 'How Lumen Coffee Roasters Tripled Newsletter Sign-ups',
            'slug' => 'lumen-coffee-roasters',
            'industry' => 'Food & Beverage',
            'excerpt' => 'A weekly brew guide and steady social posts turned a quiet blog into the roastery\'s best sales channel.',
            'results' => [
                ['label' => 'Newsletter sign-ups', 'value' => '3x'],
                ['label' => 'Posts per month', 'value' => '24'],
                ['label' => 'Hours saved weekly', 'value' => '6'],
            ],
            'body' => "## The Challenge\n\nLumen's founders roasted every morning and had no time left to write.\n\n## What We Did\n\nWe set up a brand voice, a weekly brew guide and three social posts a week, all approved from one dashboard.\n\n## The Result\n\nSign-ups tripled in four months, and the team now spends ten minutes a day on content.",
            'status' => 'published',
            'is_featured' => true,
            'published_at' => now()->subDays(10),
        ]);

        CaseStudy::create([
            'client_id' => null,
            'title' => 'Northfield Fitness: A Content Calendar That Stuck',
            'slug' => 'northfield-fitness',
            'industry' => 'Health & Fitness',
            'excerpt' => 'Short, upbeat posts and a monthly member email kept a local gym visible all year.',
            'results' => [
                ['label' => 'Member referrals', 'value' => '+40%'],
                ['label' => 'Emails opened', 'value' => '52%'],
            ],
            'body' => "## The Challenge\n\nPosting stopped every time the gym got busy.\n\n## What We Did\n\nA growth plan with social posts and a monthly member newsletter, drafted ahead and approved in batches.\n\n## The Result\n\nNorthfield has not missed a week since.",
            'status' => 'published',
            'is_featured' => false,
            'published_at' => now()->subDays(25),
        ]);

        CaseStudy::create([
            'client_id' => null,
            'title' => 'Harbor Legal: Plain-English Guides That Bring In Clients',
            'slug' => 'harbor-legal',
            'industry' => 'Legal Services',
            'excerpt' => 'Short guides to common legal questions turned a small firm\'s website into its main source of new enquiries.',
            'results' => [
                ['label' => 'Website enquiries', 'value' => '2x'],
                ['label' => 'Guides published', 'value' => '18'],
            ],
            'body' => "## The Challenge\n\nHarbor Legal's partners knew their clients' questions by heart but had no time to answer them in public.\n\n## What We Did\n\nWe turned those questions into short, plain-English guides, reviewed by a partner before publishing, plus a monthly round-up email.\n\n## The Result\n\nEnquiries through the website doubled in six months, and new clients now arrive having already read a guide.",
            'status' => 'published',
            'is_featured' => false,
            'published_at' => now()->subDays(40),
        ]);
    }

    private function addMessages(): void
    {
        ContactMessage::create([
            'name' => 'Ali Raza',
            'email' => 'ali@corner-bakery.verbena.demo',
            'message' => 'Hi, we run two bakeries in Lahore. Can you write posts in both English and Urdu?',
            'status' => 'new',
        ]);

        ContactMessage::create([
            'name' => 'Emma Clarke',
            'email' => 'emma@tidyhome.verbena.demo',
            'message' => 'Do you offer a trial month before we commit to a plan?',
            'status' => 'read',
            'read_at' => now()->subDay(),
        ]);
    }
}
