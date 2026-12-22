# Verbena

**Words that work.**

A content studio for founders who are done pretending they'll "get to content next week." Clients describe what they need, the AI drafts it in their brand voice, and they review, approve and publish from one dashboard. The same app runs the studio's website, billing, support desk and admin panel.

**Live demo:** https://verbena-three.vercel.app/login. Choose **Try the client demo** or **Try the admin demo**; no sign-up is needed.

![Client dashboard](docs/screenshots/dashboard.jpg)

---

## The Problem

Most SaaS teams don't have a content problem. They have a shipping problem.

The blog hasn't been updated in four months and the LinkedIn account is a ghost town. Writing well takes time founders don't have, hiring takes money and luck, and agencies charge $3,000/month for content that reads like it was written by someone who has never used the product.

Verbena exists to remove that friction. AI handles the volume, and people handle the judgment.

---

## What's in It

**For clients**
- **AI drafts:** blog posts, social posts and emails written by Google Gemini. Each draft uses the client's tone, keywords, words to avoid and uploaded style guide (PDF or text).
- **Review flow:** draft → in review → approved → published. Clients can also request changes.
- **Public links:** a published piece gets a shareable page at `/p/{slug}`, which is listed in the sitemap.
- **Plan limits:** each plan allows a fixed number of pieces per month. The limit is enforced and shown on the dashboard, the create page and Billing.
- **Billing:** invoices, payment by bank transfer, JazzCash, Easypaisa, Payoneer or Wise, and payment proof upload. An admin confirms each payment.
- **Team:** invite admins, editors and viewers, each role with its own permissions.
- **Also included:** monthly reports, a support desk with attachments and satisfaction ratings, and referrals (20% commission for the first three months of each referred client).

**For the studio (admin panel)**
- **Dashboard:** revenue, content and client numbers.
- **Clients:** CSV export, a PDF report, and the option to sign in as a client to help them.
- **Daily work:** a content queue with bulk actions, support tickets with internal notes, and contact messages.
- **Payments:** approve or reject payment proofs. Approving pays the invoice, applies a paid upgrade and records any referral commission.
- **Website content:** blog, case studies and testimonials.

| | |
|---|---|
| ![Content detail](docs/screenshots/content-detail.jpg) | ![New request](docs/screenshots/create.jpg) |
| ![Billing](docs/screenshots/billing.jpg) | ![Admin dashboard](docs/screenshots/admin-dashboard.jpg) |
| ![Payment review](docs/screenshots/admin-payments.jpg) | ![Pricing page](docs/screenshots/pricing.jpg) |

<p align="center"><img src="docs/screenshots/mobile-home.jpg" width="300" alt="Mobile home page"></p>

---

## Architecture Notes

If you want to build something similar, a few things are worth knowing.

**AI generation runs on a queue.** Every request dispatches `GenerateContentJob`, which retries with back-off. `AIContentService` sends the key in a header and tries each model in `GEMINI_MODELS` in order, moving on when one is busy. The client's style guide goes to the model as a document.

**Plan limits are real.** Each plan's price and monthly allowance live in `config/verbena.php`. `PlanUsage` counts what a client has used, and generation stops at the limit. An upgrade raises an invoice for the price difference, and the plan switches when an admin approves the payment. Downgrades apply at once.

**Payments are deliberately simple.** There is no card processing: clients submit proof (screenshot and reference number), and an admin approves it. It works from Pakistan and needs no foreign entity.

**Client files are private.** Payment proofs, style guides and ticket attachments are kept on the private disk. They are served through `/files/...` routes that check who is asking.

**Drafts are rendered safely.** AI and blog Markdown becomes React elements, never raw HTML, so a draft cannot run script on its public page.

**It is Inertia, not a separate SPA.** Every page is a React component rendered through Inertia, so there is no separate API layer. Public pages cache testimonials and case studies for 10 minutes.

**It is built for one operator.** The admin panel assumes a single person runs the studio.

---

## The Stack

- **Backend:** Laravel 13, PHP 8.3, with MySQL, Postgres or SQLite
- **Frontend:** React 18, Inertia.js 2, TypeScript, Tailwind CSS 4
- **AI:** Google Gemini with multi-model fallback
- **Infrastructure:** queued generation, scheduled renewals and invoices, automated backups (spatie/laravel-backup)
- **Email:** Resend or any SMTP provider
- **Analytics:** Google Analytics 4 with custom events
- **Tests:** 91 tests covering billing, plan limits, private files, security, the AI service, backups, the daily cron, the demo and every page
- **Operations:** one daily Vercel Cron job (`/cron/daily`, needs `CRON_SECRET`) bills renewals, sends reminders, ends cancelled plans and emails a database backup (`php artisan verbena:restore <file>` puts it back). AI drafts run without a queue worker on Vercel: the request page asks for the draft, so the form returns at once.

---

## Local Development

You need PHP 8.3+, Node 20+, Composer, and either SQLite or MySQL.

```bash
git clone https://github.com/saad-dev-1/verbena.git
cd verbena

composer install
npm install

cp .env.example .env
php artisan key:generate
php artisan migrate --seed
```

Add your Gemini key (`GEMINI_API_KEY`, free from [Google AI Studio](https://aistudio.google.com/apikey)) and mail settings to `.env`. Then run these four processes:

```bash
php artisan serve          # backend
npm run dev                # frontend (Vite)
php artisan queue:work     # AI generation
php artisan schedule:work  # subscription renewals, invoices, backups
```

To make your account an admin:

```bash
php artisan tinker --execute "App\Models\User::where('email', 'you@example.com')->update(['is_admin' => true]);"
```

Run the tests with `php artisan test`.

### Configuration

| Variable | Purpose |
|---|---|
| `GEMINI_API_KEY` | Google Gemini key used for drafts |
| `GEMINI_MODELS`, `GEMINI_TIMEOUT` | Models to try in order, and seconds to wait for each |
| `QUEUE_CONNECTION` | `database` with a running worker, or `sync` to write drafts during the request |
| `MAIL_MAILER`, `RESEND_API_KEY` | Email delivery (`log` writes emails to the log) |
| `VERBENA_BANK_*`, `VERBENA_JAZZCASH_*`, … | Payment details shown to clients (see `config/verbena.php`) |
| `DEMO_ENABLED` | Shows the one-click demo accounts |
| `REGISTRATION_ENABLED` | Set to `false` to close public sign-up |
| `UPLOADS_ENABLED` | File uploads (logos, style guides, payment proofs, ticket files); on by default |
| `FILE_STORE` | Where uploads are kept: `disk` locally, `database` on Vercel (no lasting disk there), up to 4 MB a file |

---

## The Live Demo

The demo runs on Vercel (PHP through the `vercel-php` runtime) with a free Neon Postgres database.

- **Sample data:** the studio, its clients, content, invoices and tickets are made up. They are rebuilt every day by `App\Services\DemoStore`.
- **Read-only:** demo accounts cannot change anything, except that the client demo can ask the AI for new drafts, within its plan limit.
- **Settings:** sign-up is closed and uploads are off. The queue runs in `sync` mode, so a draft is written during the request.

To deploy your own copy, follow these steps:
1. Import the repository in Vercel and add a Neon database.
2. Set the variables above. `DB_URL` must be Neon's **unpooled** connection string.
3. Also set `QUEUE_CONNECTION=sync`, `SESSION_DRIVER=database` and `CACHE_STORE=database`.
4. Run `php artisan migrate --force` against the database.

---

## License

MIT
