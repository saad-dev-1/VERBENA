<?php

namespace Database\Seeders;

use App\Models\BlogPost;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class BlogPostSeeder extends Seeder
{
    public function run(): void
    {
        $posts = [
            [
                'title' => 'Why Most SaaS Blogs Fail (And How to Fix Yours in 2026)',
                'excerpt' => 'Three structural traps that kill 90% of SaaS content engines — and the exact playbook to reverse them.',
                'category' => 'Strategy',
                'author_name' => 'Verbena Team',
                'published_at' => now()->subDays(3),
                'body' => <<<'MD'
## The Uncomfortable Truth

According to an Ahrefs study, over 90% of web pages get no organic traffic from Google. For SaaS founders investing in blogs, this represents thousands of dollars and hundreds of hours wasted.

The problem isn't content marketing. The problem is how most teams execute it.

## Three Structural Traps

### 1. Writing for Search Engines, Not Buyers

Teams chase high-volume keywords like "what is project management" — inflating impressions but reaching zero decision-makers.

**The fix:** Target commercial intent keywords tied directly to your ICP's buying journey.

### 2. Inconsistent Publishing

Four articles one month. Then nothing for six weeks. Search engines punish this. So do buyers.

**The fix:** A predictable cadence beats bursts of activity. 4/month every month > 12 in one week.

### 3. Distribution as an Afterthought

Publishing and waiting for Google is not a strategy. It's a prayer.

**The fix:** Every piece should have a distribution plan — LinkedIn, newsletter, sales enablement.

## The 30-Day Fix

**Week 1:** Audit existing content. Kill what doesn't rank. Consolidate what overlaps.

**Week 2:** Build a production system. Templates, briefs, and AI-assisted drafting.

**Week 3:** Establish distribution. LinkedIn, newsletters, community posts.

**Week 4:** Add contextual CTAs. Turn readers into pipeline.

---

The winners in 2026 won't be those publishing the most. They'll be those publishing the *right* content, consistently, with systems that scale.

Ready to fix your blog? [Start with a free content audit.](/register)
MD,
            ],
            [
                'title' => 'AI + Human: The Content Workflow of 2026',
                'excerpt' => 'How AI-native studios deliver faster without sacrificing quality — a look inside the modern content engine.',
                'category' => 'Process',
                'author_name' => 'Verbena Team',
                'published_at' => now()->subDays(7),
                'body' => <<<'MD'
## The Old Way Is Dead

Traditional content agencies charge $500+ per blog post. Turnaround: 2-3 weeks. Quality: inconsistent. Every project starts from scratch.

This model made sense in 2015. In 2026, it's obsolete.

## The AI-Native Workflow

Modern content studios combine two forces:

1. **AI agents** — draft at scale, research in seconds, never get tired
2. **Human editors** — refine for quality, ensure accuracy, inject voice

The result: more output for the same budget, with a voice that stays consistent from post to post.

## Inside the Process

### Stage 1: Research (AI-driven)

AI analyzes top-ranking content, extracts patterns, identifies gaps. What used to take a strategist 4 hours now takes 10 minutes.

### Stage 2: Drafting (AI-assisted)

First drafts generated with your brand voice, target keywords, and structural requirements baked in.

### Stage 3: Refinement (Human-led)

An editor reads, rewrites, fact-checks, and polishes. This is where craft lives.

### Stage 4: Optimization (AI-verified)

SEO score, readability, keyword density, internal links — all checked programmatically.

## What This Means for Buyers

- **Faster delivery** — 3-5 days vs. 2-3 weeks
- **Lower cost** — $50-100 per post vs. $500+
- **Better quality** — consistent voice across every piece
- **Scalable** — grow from 4 to 40 posts/month without hiring

The future isn't AI *or* humans. It's AI *and* humans — each doing what they do best.
MD,
            ],
            [
                'title' => 'SEO Is Not Dead — It Just Got Smarter',
                'excerpt' => 'What Google really wants in 2026, and why thin content no longer has a place in modern search.',
                'category' => 'SEO',
                'author_name' => 'Verbena Team',
                'published_at' => now()->subDays(14),
                'body' => <<<'MD'
## The Death of Cheap SEO

For a decade, "SEO" meant keyword stuffing, link farms, and 500-word articles stuffed with exact-match phrases.

That era is over. Google's 2024-2026 algorithm updates wiped out thin content.

## What Actually Ranks Now

### 1. Depth Over Length

A 1,200-word article that fully answers a question beats a 3,000-word article that rambles. Focus on completeness, not word count.

### 2. Topical Authority

Google rewards sites that consistently publish on one topic. A SaaS blog with 50 deep articles on "workflow automation" beats a blog with 500 articles on everything.

### 3. Original Insight

Recycled content is dead. Every piece needs:
- First-hand experience
- Specific examples
- Data or unique perspective

### 4. Technical Excellence

- Fast page loads
- Mobile-first design
- Schema markup
- Clean internal linking

## The 2026 SEO Playbook

**Step 1:** Pick 5-10 core topics you'll own

**Step 2:** Build topic clusters (pillar + supporting articles)

**Step 3:** Publish 4-8 in-depth pieces per topic per quarter

**Step 4:** Update old content every 6 months

**Step 5:** Track rankings, iterate, expand

## What to Ignore

- Keyword density scores
- Exact-match anchors
- Backlink spam
- "1,500 words minimum"

Google's goal is simple: return the best answer to every query. Do that, and rankings follow.

---

Need content that ranks? [Verbena delivers publish-ready blogs](/services) that consistently hit page one.
MD,
            ],
            [
                'title' => 'How We Cut Content Costs by 85% Without Losing Quality',
                'excerpt' => 'A behind-the-scenes look at the AI-native approach that makes premium content accessible to every business.',
                'category' => 'Case Study',
                'author_name' => 'Verbena Team',
                'published_at' => now()->subDays(21),
                'body' => <<<'MD'
## The Problem

Ask SaaS founders about content and you hear the same thing: it is too expensive.

Traditional agencies quoted $3,000-$8,000/month. Freelancers charged $500+ per post with inconsistent quality.

## The Experiment

We asked: what if we rebuilt content production from the ground up?

**Traditional stack:**
- 1 strategist ($5K/month)
- 2 writers ($4K each)
- 1 editor ($4K)
- Total: ~$17K/month for 12-16 posts

**Our stack:**
- AI drafting system
- Human editor
- Quality automation
- Total: ~$2K/month for 12-16 posts

## What the Numbers Say

On paper, the second stack costs roughly 85-90% less for the same number of posts. The savings are real only if quality holds, which is why every piece still goes through a human editor and the client's approval before it is published.

## What Made It Work

### 1. Systematized Research

AI handles the 80% grunt work: SERP analysis, keyword mapping, outline generation.

### 2. Quality Gates

Every piece passes through:
- AI hallucination check
- Fact verification
- Brand voice alignment
- SEO optimization

### 3. Human Oversight

The editor is the bottleneck — and that's intentional. Speed without quality is worthless.

## What This Means for You

If you've been told content marketing "isn't affordable," think again. The economics have changed.

Businesses can now get premium content at prices that were impossible even two years ago.

---

Want to see what this looks like for your business? [Book a free content audit.](/register)
MD,
            ],
            [
                'title' => 'The 5 Content Types That Actually Convert for B2B SaaS',
                'excerpt' => 'Forget vanity metrics. These five formats consistently turn readers into qualified pipeline.',
                'category' => 'Strategy',
                'author_name' => 'Verbena Team',
                'published_at' => now()->subDays(28),
                'body' => <<<'MD'
## Not All Content Is Equal

Most SaaS blogs publish a mix of formats — tutorials, thought leadership, product updates, news.

But only a few formats actually drive pipeline. Here are the five that work.

## 1. Comparison Posts

**Format:** "X vs. Y" or "Best [Category] Tools for [Audience]"

**Why it works:** Buyers actively searching for alternatives are ready to switch. High commercial intent.

**Example:** "Best Workflow Automation Tools for Remote Teams in 2026"

## 2. Problem-Solution Deep Dives

**Format:** Identify a specific pain → explain why it happens → show how to solve it

**Why it works:** Mirrors the buyer's actual journey. Builds trust before pitching.

**Example:** "Why Your Team Keeps Missing Deadlines (And How to Fix It)"

## 3. ROI / Business Case Templates

**Format:** Interactive calculators or downloadable templates

**Why it works:** Gives buyers ammunition to convince their boss. Positions you as a partner, not a vendor.

**Example:** "The Workflow Automation ROI Calculator"

## 4. Customer Stories (With Numbers)

**Format:** Specific customer → specific problem → specific result

**Why it works:** Social proof with data. Buyers trust other buyers.

**Example:** "How [Company] Cut Meeting Time by 40% with Automation"

## 5. Implementation Guides

**Format:** Step-by-step guides for getting value from your product category

**Why it works:** Captures buyers researching "how to do X" before they know your product exists.

**Example:** "The Complete Guide to Setting Up Workflow Automation in 2026"

## What Doesn't Work

- **News posts** — nobody searches for "our company raised money"
- **Generic thought leadership** — "The future of AI" doesn't drive pipeline
- **Product feature announcements** — save for email, not blog

## The 80/20 Rule

80% of your content should be:
- Comparison
- Problem-solution
- ROI tools

20% can be experimental. The rest is noise.

---

Want a content plan built for pipeline? [Verbena handles strategy, writing, and distribution.](/services)
MD,
            ],
            [
                'title' => 'Content Distribution: The 90% of Work You\'re Probably Ignoring',
                'excerpt' => 'Creating content is 10% of the job. Here\'s how to actually get it in front of people.',
                'category' => 'Process',
                'author_name' => 'Verbena Team',
                'published_at' => now()->subDays(35),
                'body' => <<<'MD'
## The Distribution Problem

Most content teams spend 90% of their time creating and 10% distributing.

The reverse is closer to what actually works.

## Why Distribution Fails

The typical SaaS blog workflow:
1. Write article
2. Publish to website
3. Share once on LinkedIn
4. Wait

If you're doing this, you're leaving 80% of your reach on the table.

## The 10-Channel Framework

Every piece of content should be repurposed into:

### Owned Channels
1. **Website blog** — the original
2. **Newsletter** — a dedicated email
3. **LinkedIn** — 2-3 posts over a week
4. **Twitter/X thread** — key insights
5. **YouTube/Video** — script adaptation
6. **Podcast clip** — if applicable

### Earned Channels
7. **Community posts** — relevant Slack/Discord/Reddit
8. **Outreach** — share with 5-10 relevant people
9. **Guest posts** — expanded versions
10. **Sales enablement** — share with prospects

## The Time Investment

For a single 1,500-word post:
- Writing: 3-4 hours
- Distribution: 6-8 hours over 2 weeks
- **Total ROI: 10-20x more reach**

## The Systems That Work

**Automate what you can:**
- Social scheduling (Buffer, Later)
- Newsletter platforms (ConvertKit, Resend)
- Cross-posting tools

**Batch what you can't:**
- Create a "distribution week" every month
- Write all social posts in one sitting
- Schedule everything in advance

## The Compound Effect

One well-distributed piece can drive:
- 500+ LinkedIn views
- 200+ newsletter opens
- 50+ website visits
- 5+ qualified leads

The math is compelling. The execution is what separates top performers.

---

Verbena handles content *and* distribution. [See how it works →](/services)
MD,
            ],
        ];

        foreach ($posts as $post) {
            BlogPost::updateOrCreate(
                ['slug' => Str::slug($post['title'])],
                [
                    'title' => $post['title'],
                    'slug' => Str::slug($post['title']),
                    'excerpt' => $post['excerpt'],
                    'body' => $post['body'],
                    'category' => $post['category'],
                    'author_name' => $post['author_name'],
                    'status' => 'published',
                    'published_at' => $post['published_at'],
                ]
            );
        }
    }
}