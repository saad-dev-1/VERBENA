# Verbena

**Words that work.**

A content studio for founders who are done pretending they'll "get to content next week."

---

## The Problem

Most SaaS teams don't have a content problem. They have a shipping problem.

You know content matters. You've read the threads. You've bookmarked the playbooks. And yet — the blog hasn't been updated in four months, the LinkedIn account is a ghost town, and the "newsletter" is still just a Mailchimp account collecting dust.

It's not laziness. It's friction. Writing well takes time you don't have. Hiring takes money and luck. Agencies charge $3,000/month for content that reads like it was written by someone who's never used your product.

Verbena exists to remove that friction.

---

## What It Does

Verbena is a content studio that runs on AI speed and editorial discipline.

You describe what you need. Our system drafts, refines, and delivers publish-ready content. You review, approve, publish. That's it.

Three services, one pipeline:

**Blog Posts** — Long-form articles engineered to rank. Written for humans first, optimized for search engines second. From $50/post.

**Social Media** — Consistent daily posts across LinkedIn, X, and Instagram. Built from your blog content, tuned to each platform's rhythm. From $300/month.

**Email Newsletters** — Newsletters people actually open. Nurture your list, drive repeat revenue. From $200/month.

Everything ships from one dashboard. One voice. One standard.

---

## The Process

From first call to first deliverable in under a week.

**Day 0 — Discovery.** A 15-minute call. We learn your business, market, and goals. No lengthy onboarding, no 40-page briefs.

**Day 1–2 — Strategy.** Keyword research, content plan, and brand voice calibration. We build the system before we write a single word.

**Day 3–5 — Production.** AI agents draft at speed. Human editors refine for taste, accuracy, and voice. Every piece is reviewed before it ships.

**Day 6–7 — Delivery.** Publish-ready content arrives in your inbox. Review it, request changes, or ship it as-is.

The rhythm holds every month. No chasing, no delays, no waiting on freelancers who've gone silent.

---

## Why It Works

AI is very good at generating words. It's not very good at knowing which words matter.

That's the whole thesis. We don't sell "AI content" — we sell the output of a system where AI handles the volume and humans handle the judgment. The result is content that reads like someone cared about it, because someone did.

Three things make the difference:

**Voice matters more than volume.** Every client's content runs through their brand voice — tone, keywords, words to avoid, sample writing. The AI doesn't guess; it's been calibrated.

**Consistency compounds.** Eight posts a month for twelve months outperforms thirty posts in a burst and silence. We hold the cadence.

**Review is non-negotiable.** Every piece passes through human editing. Factual claims get checked. Tonal slips get caught. The AI is a drafting engine, not a publisher.

---

## The Stack

Built with the tools we'd want to use ourselves.

- **Backend** — Laravel 13, PHP 8.3, MySQL (SQLite for local development)
- **Frontend** — React 19, Inertia.js v2, TypeScript, Tailwind CSS v4
- **AI** — Google Gemini API with multi-model fallback
- **Infrastructure** — Queue-based generation, scheduled tasks, automated backups
- **Payments** — Manual approval flow (Payoneer, Wise, bank transfer) — no card processing
- **Analytics** — Google Analytics 4 with custom event tracking
- **Email** — SMTP via Gmail (production will move to a proper provider once the domain is verified)

The stack is boring on purpose. We'd rather spend time on the content engine than on infrastructure decisions.

---

## The Dashboard

Clients get access to a full content portal.

**Dashboard** — Real-time stats, plan usage, recent content, onboarding checklist.

**Content Library** — Every piece with status, type, word count, and approval flow. Filter, search, approve, request changes.

**Reports** — Monthly performance. Views, published count, content mix, growth trend.

**Billing** — Subscription management, invoice history, payment proof submission.

**Team** — Invite admins, editors, and viewers with role-based permissions.

**Referrals** — Every client gets a referral code. 20% commission for the first three months of each referred client's subscription.

**Support** — Direct ticket system with attachments and satisfaction ratings.

The admin panel runs everything — clients, content moderation, tickets, payments, testimonials, case studies, referrals, blog CMS, and revenue metrics.

---

## Architecture Notes

If you're here because you want to build something similar, a few things worth knowing:

**AI generation runs asynchronously.** Every content request dispatches a queued job. The client sees a live progress bar, but the actual generation happens in the background. This keeps the request thread fast and makes retries cheap.

**The dashboard is Inertia, not a SPA.** Every page is a server-rendered React component via Inertia. No separate API layer, no client-side routing complexity. The trade-off: no native mobile app, but full auth and data come for free.

**Public-facing pages are cached aggressively.** Homepage testimonials, case studies, and blog listings cache for 10 minutes and invalidate on admin action. The database load on the homepage went from 4–6 queries per request to zero.

**Payments are deliberately simple.** No Stripe, no card processing. Clients submit payment proof (screenshot + reference number), admin approves manually. It's not glamorous, but it works from Pakistan and requires no foreign entity.

**Everything is designed for one-person operation.** The admin panel assumes a single operator. There's no multi-admin conflict handling, no activity logs beyond what's needed, no enterprise-grade permissions. This is intentional — adding complexity for scale we don't have yet is premature.

---

## Local Development

Prerequisites: PHP 8.3, Node 20+, Composer, and either SQLite or MySQL.

```bash
# Clone
git clone https://github.com/saad-dev-1/verbena.git
cd verbena

# Install dependencies
composer install
npm install

# Configure environment
cp .env.example .env
php artisan key:generate

# Configure .env with your Gemini API key, Gmail SMTP credentials,
# and any other service credentials

# Run migrations
php artisan migrate

# Start four terminals
php artisan serve          # Backend
npm run dev                # Frontend (Vite)
php artisan queue:work     # AI generation
php artisan schedule:work  # Subscription renewals, backups
The queue worker is not optional. AI content generation, email notifications, and subscription renewals all run through the queue. If it's not running, nothing happens.

Deployment
The project ships with configuration for Railway (production MySQL) and includes a manual SQLite backup path for local development. The railway.json and nixpacks.toml files at the project root handle the build pipeline.

For production:

Set APP_ENV=production and APP_DEBUG=false

Configure a real database (MySQL or PostgreSQL)

Move email to a proper transactional provider (Resend, Postmark) once the domain is verified

Set up supervisor or systemd to keep queue workers and schedulers alive

Enable automated backups to a cloud destination (S3, R2, or similar)

The application has been designed to run as a single Railway web service plus a worker service plus a cron service. No Kubernetes, no auto-scaling, no observability stack.

What This Is Not
It's not a Jasper competitor. Jasper sells AI tools for people who want to write their own content. Verbena sells finished content for people who don't.

It's not an agency. Agencies sell human hours. Verbena sells a system that combines AI volume with human judgment at a price point that no agency can match.

It's not trying to be everything. The scope is deliberately narrow: blog posts, social media, and newsletters for SaaS founders. Expansion will come from depth, not breadth.

The Founding Client Program
Verbena is new. The first ten clients get terms we won't repeat.

What you get:

50% off for the first three months

Direct access to the founder

Influence over the product roadmap

Lifetime 20% discount after the founding period ends

Priority support

What we ask:

Honest feedback on content quality

A testimonial once you see results

Patience as we build

Open communication

Applications are open through the site. Spots are limited because I'm the only one reviewing them.

License
This project is not open source. The code is published publicly for transparency and portfolio purposes, but the product, brand, and business model are proprietary.

If you want to use ideas from this codebase to build your own tool, that's fine. If you want to use the Verbena name or brand, reach out first.

Contact
Built by Saad Ahmad, in Pakistan.

For questions, partnerships, or early access: sa1717595@gmail.com

For press and content inquiries: check the blog — we publish about once a month, when we have something worth saying.
