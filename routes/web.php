<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\BillingController;
use App\Http\Controllers\BlogPostController;
use App\Http\Controllers\CaseStudyController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\ContentGenerationController;
use App\Http\Controllers\InvitationController;
use App\Http\Controllers\OnboardingController;
use App\Http\Controllers\PaymentSubmissionController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ReferralController;
use App\Http\Controllers\SettingsController;
use App\Http\Controllers\SubscriptionController;
use App\Http\Controllers\SupportTicketController;
use App\Http\Controllers\TeamController;
use App\Http\Controllers\TestimonialController;
use App\Models\CaseStudy;
use App\Models\ContentPiece;
use App\Models\ContentRequest;
use App\Models\Invoice;
use App\Models\PaymentSubmission;
use App\Models\Testimonial;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// ============================================
// PUBLIC ROUTES
// ============================================

Route::get('/', function () {
    $testimonials = Cache::remember('home.testimonials', 600, function () {
        return Testimonial::approved()
            ->orderByDesc('is_featured')
            ->latest()
            ->take(6)
            ->get()
            ->map(fn ($t) => [
                'id' => $t->id,
                'content' => $t->content,
                'rating' => $t->rating,
                'author_name' => $t->author_name,
                'author_role' => $t->author_role,
                'company_name' => $t->company_name,
                'is_featured' => $t->is_featured,
            ]);
    });

    $featuredCaseStudies = Cache::remember('home.case_studies', 600, function () {
        return CaseStudy::published()
            ->orderByDesc('is_featured')
            ->latest('published_at')
            ->take(3)
            ->get()
            ->map(fn ($cs) => [
                'id' => $cs->id,
                'title' => $cs->title,
                'slug' => $cs->slug,
                'industry' => $cs->industry,
                'excerpt' => $cs->excerpt,
                'results' => $cs->results,
            ]);
    });

    return Inertia::render('Home', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
        'testimonials' => $testimonials,
        'featuredCaseStudies' => $featuredCaseStudies,
    ]);
})->name('home');

Route::get('/services', fn () => Inertia::render('Services'))->name('services');
Route::get('/pricing', fn () => Inertia::render('Pricing'))->name('pricing');
Route::get('/about', fn () => Inertia::render('About'))->name('about');
Route::get('/contact', fn () => Inertia::render('Contact'))->name('contact');

Route::post('/contact', [ContactController::class, 'store'])
    ->middleware('throttle:contact-form')
    ->name('contact.store');

Route::get('/blog', [BlogPostController::class, 'index'])->name('blog');
Route::get('/blog/{slug}', [BlogPostController::class, 'show'])->name('blog.show');

Route::get('/case-studies', [CaseStudyController::class, 'index'])->name('case-studies');
Route::get('/case-studies/{slug}', [CaseStudyController::class, 'show'])->name('case-studies.show');

Route::get('/terms', fn () => Inertia::render('Legal/Terms'))->name('terms');
Route::get('/privacy', fn () => Inertia::render('Legal/Privacy'))->name('privacy');
Route::get('/refund', fn () => Inertia::render('Legal/Refund'))->name('refund');
Route::get('/cookies', fn () => Inertia::render('Legal/Cookies'))->name('cookies');

Route::get('/p/{slug}', function ($slug) {
    $content = ContentPiece::where('slug', $slug)
        ->where('is_public', true)
        ->where('status', 'published')
        ->with('client:id,company_name')
        ->firstOrFail();

    return Inertia::render('PublicContent', ['content' => $content]);
})->name('public.content');

Route::get('/sitemap.xml', function () {
    $urls = [
        ['loc' => url('/'), 'changefreq' => 'weekly', 'priority' => '1.0'],
        ['loc' => url('/services'), 'changefreq' => 'monthly', 'priority' => '0.9'],
        ['loc' => url('/pricing'), 'changefreq' => 'monthly', 'priority' => '0.9'],
        ['loc' => url('/about'), 'changefreq' => 'monthly', 'priority' => '0.7'],
        ['loc' => url('/contact'), 'changefreq' => 'monthly', 'priority' => '0.7'],
        ['loc' => url('/blog'), 'changefreq' => 'weekly', 'priority' => '0.8'],
        ['loc' => url('/case-studies'), 'changefreq' => 'monthly', 'priority' => '0.8'],
    ];

    $publishedContent = ContentPiece::where('is_public', true)
        ->where('status', 'published')
        ->select('slug', 'updated_at')
        ->get();

    foreach ($publishedContent as $piece) {
        $urls[] = [
            'loc' => url('/p/' . $piece->slug),
            'changefreq' => 'monthly',
            'priority' => '0.6',
            'lastmod' => $piece->updated_at->toAtomString(),
        ];
    }

    $xml = '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
    $xml .= '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";

    foreach ($urls as $url) {
        $xml .= "  <url>\n";
        $xml .= "    <loc>" . htmlspecialchars($url['loc']) . "</loc>\n";
        if (isset($url['lastmod'])) {
            $xml .= "    <lastmod>" . $url['lastmod'] . "</lastmod>\n";
        }
        $xml .= "    <changefreq>" . $url['changefreq'] . "</changefreq>\n";
        $xml .= "    <priority>" . $url['priority'] . "</priority>\n";
        $xml .= "  </url>\n";
    }

    $xml .= '</urlset>';

    return response($xml, 200)->header('Content-Type', 'application/xml');
})->name('sitemap');

// ============================================
// TEAM INVITATION (Public)
// ============================================

Route::get('/team/accept/{token}', [InvitationController::class, 'show'])->name('team.accept');
Route::post('/team/accept/{token}', [InvitationController::class, 'accept'])->name('team.accept.submit');

// ============================================
// AUTHENTICATED CLIENT ROUTES
// ============================================

Route::middleware(['auth', 'client.access'])->group(function () {

    Route::post('/testimonials', [TestimonialController::class, 'store'])->name('testimonials.store');
    Route::get('/referrals', [ReferralController::class, 'index'])->name('referrals');

    // ----------------------------------------
    // Dashboard
    // ----------------------------------------
    Route::get('/dashboard', function () {
        /** @var \App\Models\User $user */
        $user = Auth::user();
        $client = $user->client();

        $stats = ['delivered' => 0, 'pending' => 0, 'total' => 0, 'words_written' => 0];

        if ($client) {
            $contentStats = ContentPiece::where('client_id', $client->id)
                ->selectRaw('
                    COUNT(*) as total,
                    SUM(CASE WHEN status = "published" THEN 1 ELSE 0 END) as delivered,
                    SUM(CASE WHEN status = "review" THEN 1 ELSE 0 END) as pending,
                    COALESCE(SUM(word_count), 0) as words_written
                ')
                ->first();

            $stats = [
                'delivered' => (int) ($contentStats->delivered ?? 0),
                'pending' => (int) ($contentStats->pending ?? 0),
                'total' => (int) ($contentStats->total ?? 0),
                'words_written' => (int) ($contentStats->words_written ?? 0),
            ];
        }

        $recentContent = $client
            ? ContentPiece::where('client_id', $client->id)
                ->select('id', 'title', 'type', 'status', 'word_count', 'created_at')
                ->latest()
                ->take(4)
                ->get()
            : collect();

        $subscription = $client
            ? $client->subscription()->whereIn('status', ['active', 'cancelled'])->latest()->first()
            : null;

        $planLimits = [
            'starter' => ['blogs' => 2, 'social' => 10, 'emails' => 0],
            'growth' => ['blogs' => 4, 'social' => 20, 'emails' => 2],
            'premium' => ['blogs' => 8, 'social' => 40, 'emails' => 4],
        ];
        $currentPlan = $subscription?->plan ?? 'starter';
        $limits = $planLimits[$currentPlan] ?? $planLimits['starter'];

        $thisMonth = ['blogs' => 0, 'social' => 0, 'emails' => 0];

        if ($client) {
            $monthStats = ContentPiece::where('client_id', $client->id)
                ->whereMonth('created_at', now()->month)
                ->whereYear('created_at', now()->year)
                ->selectRaw('
                    SUM(CASE WHEN type = "blog" THEN 1 ELSE 0 END) as blogs,
                    SUM(CASE WHEN type = "social" THEN 1 ELSE 0 END) as social,
                    SUM(CASE WHEN type = "email" THEN 1 ELSE 0 END) as emails
                ')
                ->first();

            $thisMonth = [
                'blogs' => (int) ($monthStats->blogs ?? 0),
                'social' => (int) ($monthStats->social ?? 0),
                'emails' => (int) ($monthStats->emails ?? 0),
            ];
        }

        $hasBrandVoice = false;
        if ($client) {
            $hasBrandVoice = (
                !empty($client->brand_keywords) || !empty($client->brand_avoid_words) ||
                !empty($client->company_description) || !empty($client->logo_path) ||
                !empty($client->style_guide_path) ||
                (!empty($client->brand_colors) && is_array($client->brand_colors) && count($client->brand_colors) > 0) ||
                ($client->brand_tone && $client->brand_tone !== 'Professional')
            );
        }

        $onboardingSteps = [
            'has_requested_content' => $client ? ContentPiece::where('client_id', $client->id)->exists() : false,
            'has_brand_voice' => $hasBrandVoice,
            'has_logo' => $client ? $client->hasLogo() : false,
            'has_viewed_reports' => $user->viewed_reports_at !== null,
        ];

        $publishedCount = $client
            ? ContentPiece::where('client_id', $client->id)->where('status', 'published')->count()
            : 0;

        $existingTestimonial = $client
            ? Testimonial::where('client_id', $client->id)->latest()->first()
            : null;

        return Inertia::render('Dashboard', [
            'stats' => $stats,
            'recentContent' => $recentContent,
            'subscription' => $subscription,
            'planLimits' => $limits,
            'thisMonth' => $thisMonth,
            'onboarding' => [
                'completed' => $user->hasCompletedOnboarding(),
                'welcomeSeen' => $user->welcome_modal_seen,
                'steps' => $onboardingSteps,
            ],
            'testimonial' => [
                'published_content_count' => $publishedCount,
                'existing' => $existingTestimonial ? [
                    'status' => $existingTestimonial->status,
                    'content' => $existingTestimonial->content,
                    'rating' => $existingTestimonial->rating,
                ] : null,
            ],
        ]);
    })->name('dashboard');

    Route::post('/onboarding/welcome-seen', [OnboardingController::class, 'markWelcomeSeen'])->name('onboarding.welcomeSeen');
    Route::post('/onboarding/complete', [OnboardingController::class, 'complete'])->name('onboarding.complete');

    // ----------------------------------------
    // Content — List (optimized columns)
    // ----------------------------------------
    Route::get('/content', function () {
        /** @var \App\Models\User $user */
        $user = Auth::user();
        $client = $user->client();
        $contentItems = $client
            ? ContentPiece::where('client_id', $client->id)
                ->select('id', 'title', 'type', 'status', 'word_count', 'created_at')
                ->latest()
                ->get()
            : collect();

        return Inertia::render('Content', ['contentItems' => $contentItems]);
    })->name('content');

    // ----------------------------------------
    // Content — Create (permission)
    // ----------------------------------------
    Route::middleware('client.permission:create_content')->group(function () {
        Route::get('/content/create', function () {
            /** @var \App\Models\User $user */
            $user = Auth::user();
            $client = $user->client();

            if (!$client || !$user->canCreateContent($client)) {
                abort(403, 'You do not have permission to create content.');
            }

            return Inertia::render('ContentCreate');
        })->name('content.create');

        Route::post('/content/generate', [ContentGenerationController::class, 'store'])
            ->middleware('throttle:ai-generation')
            ->name('content.generate');

        Route::post('/content/{content}/request-changes', [ContentGenerationController::class, 'requestChanges'])
            ->name('content.requestChanges');
    });

    // Content — Approve / Publish
    Route::middleware('client.permission:approve_content')->group(function () {
        Route::post('/content/{content}/approve', [ContentGenerationController::class, 'approve'])->name('content.approve');
        Route::post('/content/{content}/publish', [ContentGenerationController::class, 'publish'])->name('content.publish');
        Route::post('/content/{content}/unpublish', [ContentGenerationController::class, 'unpublish'])->name('content.unpublish');
    });

    // ----------------------------------------
    // Content Requests — List (optimized)
    // ----------------------------------------
    Route::get('/requests', function () {
        /** @var \App\Models\User $user */
        $user = Auth::user();
        $client = $user->client();
        $requests = $client
            ? ContentRequest::where('client_id', $client->id)
                ->select('id', 'type', 'title', 'status', 'priority', 'created_at')
                ->latest()
                ->get()
            : collect();

        return Inertia::render('Requests', ['requests' => $requests]);
    })->name('requests');

    Route::get('/requests/{id}', function ($id) {
        /** @var \App\Models\User $user */
        $user = Auth::user();
        $client = $user->client();
        $contentRequest = ContentRequest::findOrFail($id);

        if (!$client || $contentRequest->client_id !== $client->id) {
            abort(403);
        }

        return Inertia::render('RequestShow', [
            'request' => $contentRequest,
            'userEmail' => $user->email,
        ]);
    })->name('requests.show');

    Route::get('/requests/{id}/status', function ($id) {
        /** @var \App\Models\User $user */
        $user = Auth::user();
        $client = $user->client();
        $contentRequest = ContentRequest::findOrFail($id);

        if (!$client || $contentRequest->client_id !== $client->id) {
            abort(403);
        }

        return response()->json([
            'status' => $contentRequest->status,
            'content_piece_id' => $contentRequest->content_piece_id,
            'error_message' => $contentRequest->error_message,
        ]);
    })->name('requests.status');

    // ----------------------------------------
    // Content Detail
    // ----------------------------------------
    Route::get('/content/{id}', function ($id) {
        $content = ContentPiece::findOrFail($id);
        /** @var \App\Models\User $user */
        $user = Auth::user();

        if ($user->is_admin) {
            return Inertia::render('ContentDetail', [
                'content' => $content,
                'isAdminView' => true,
            ]);
        }

        $client = $user->client();

        if (!$client || $content->client_id !== $client->id) {
            abort(403);
        }

        return Inertia::render('ContentDetail', ['content' => $content]);
    })->name('content.show');

    // ----------------------------------------
    // Reports
    // ----------------------------------------
    Route::get('/reports', function () {
        /** @var \App\Models\User $user */
        $user = Auth::user();
        if (!$user->viewed_reports_at) {
            $user->update(['viewed_reports_at' => now()]);
        }

        $client = $user->client();

        if (!$client) {
            return Inertia::render('Reports', ['stats' => null, 'monthlyData' => [], 'contentBreakdown' => []]);
        }

        $stats = ContentPiece::where('client_id', $client->id)
            ->selectRaw('
                COUNT(*) as total,
                SUM(CASE WHEN status = "published" THEN 1 ELSE 0 END) as published,
                COALESCE(SUM(word_count), 0) as words
            ')
            ->first();

        $totalContent = (int) $stats->total;
        $publishedContent = (int) $stats->published;
        $totalWords = (int) $stats->words;

        $fourMonthsAgo = now()->subMonths(3)->startOfMonth();
        $driver = DB::connection()->getDriverName();
        $monthExpr = match ($driver) {
            'sqlite' => "strftime('%Y-%m', created_at)",
            'pgsql' => "TO_CHAR(created_at, 'YYYY-MM')",
            default => "DATE_FORMAT(created_at, '%Y-%m')",
        };

        $monthlyRaw = ContentPiece::where('client_id', $client->id)
            ->where('created_at', '>=', $fourMonthsAgo)
            ->selectRaw("{$monthExpr} as month, COUNT(*) as count")
            ->groupBy('month')
            ->pluck('count', 'month')
            ->toArray();

        $monthlyData = [];
        for ($i = 3; $i >= 0; $i--) {
            $date = now()->subMonths($i);
            $key = $date->format('Y-m');
            $monthlyData[] = ['month' => $date->format('M'), 'count' => (int) ($monthlyRaw[$key] ?? 0)];
        }

        $breakdownRaw = ContentPiece::where('client_id', $client->id)
            ->selectRaw('
                SUM(CASE WHEN type = "blog" THEN 1 ELSE 0 END) as blog,
                SUM(CASE WHEN type = "social" THEN 1 ELSE 0 END) as social,
                SUM(CASE WHEN type = "email" THEN 1 ELSE 0 END) as email
            ')
            ->first();

        $contentBreakdown = [
            'blog' => (int) ($breakdownRaw->blog ?? 0),
            'social' => (int) ($breakdownRaw->social ?? 0),
            'email' => (int) ($breakdownRaw->email ?? 0),
        ];

        return Inertia::render('Reports', [
            'stats' => [
                'total_content' => $totalContent,
                'published_content' => $publishedContent,
                'total_words' => $totalWords,
                'monthly_growth' => ($monthlyData[3]['count'] ?? 0) - ($monthlyData[0]['count'] ?? 0),
            ],
            'monthlyData' => $monthlyData,
            'contentBreakdown' => $contentBreakdown,
        ]);
    })->name('reports');

    // ----------------------------------------
    // Billing
    // ----------------------------------------
    Route::middleware('client.permission:manage_billing')->group(function () {
        Route::get('/billing', function () {
            /** @var \App\Models\User $user */
            $user = Auth::user();
            $client = $user->client();

            if (!$client || !$user->canManageBilling($client)) {
                abort(403, 'You do not have permission to view billing.');
            }

            $subscription = $client->subscription()->whereIn('status', ['active', 'cancelled'])->latest()->first();
            $invoices = Invoice::where('client_id', $client->id)->latest('issued_at')->take(12)->get();
            $paymentMethod = $client->paymentMethods()->where('is_default', true)->first();
            $unpaidCount = Invoice::where('client_id', $client->id)->where('status', '!=', 'paid')->count();

            $submissions = PaymentSubmission::where('client_id', $client->id)
                ->with('invoice:id,invoice_number')
                ->latest()
                ->take(20)
                ->get();

            return Inertia::render('Billing', [
                'subscription' => $subscription,
                'invoices' => $invoices,
                'paymentMethod' => $paymentMethod,
                'unpaidCount' => $unpaidCount,
                'submissions' => $submissions,
                'paymentMethods' => config('verbena.payment.methods'),
            ]);
        })->name('billing');

        Route::post('/billing/upgrade', [SubscriptionController::class, 'upgrade'])->name('billing.upgrade');
        Route::post('/billing/cancel', [SubscriptionController::class, 'cancel'])->name('billing.cancel');
        Route::post('/billing/resume', [SubscriptionController::class, 'resume'])->name('billing.resume');
        Route::post('/billing/payment-method', [BillingController::class, 'updatePaymentMethod'])->name('billing.paymentMethod.update');
        Route::get('/billing/invoices/{invoice}/download', [BillingController::class, 'downloadInvoice'])->name('billing.invoice.download');
        Route::post('/billing/invoices/{invoice}/pay', [BillingController::class, 'payInvoice'])->name('billing.invoice.pay');

        Route::post('/billing/payment-submissions', [PaymentSubmissionController::class, 'store'])->name('billing.payment-submissions.store');
        Route::get('/billing/payment-submissions', [PaymentSubmissionController::class, 'index'])->name('billing.payment-submissions.index');
    });

    // ----------------------------------------
    // Settings
    // ----------------------------------------
    Route::get('/settings', function () {
        /** @var \App\Models\User $user */
        $user = Auth::user();
        $client = $user->client();

        return Inertia::render('Settings', [
            'client' => $client,
            'notificationPreferences' => $user->allNotificationPreferences(),
        ]);
    })->name('settings');

    Route::post('/settings/profile', [SettingsController::class, 'updateProfile'])->name('settings.profile');
    Route::post('/settings/password', [SettingsController::class, 'updatePassword'])->name('settings.password');
    Route::post('/settings/notifications', [SettingsController::class, 'updateNotifications'])->name('settings.notifications');

    Route::middleware('client.permission:manage_brand')->group(function () {
        Route::post('/settings/brand', [SettingsController::class, 'updateBrand'])->name('settings.brand');
        Route::post('/settings/logo', [SettingsController::class, 'uploadLogo'])->name('settings.logo.upload');
        Route::delete('/settings/logo', [SettingsController::class, 'deleteLogo'])->name('settings.logo.delete');
        Route::post('/settings/style-guide', [SettingsController::class, 'uploadStyleGuide'])->name('settings.styleGuide.upload');
        Route::delete('/settings/style-guide', [SettingsController::class, 'deleteStyleGuide'])->name('settings.styleGuide.delete');
        Route::post('/settings/brand-colors', [SettingsController::class, 'updateBrandColors'])->name('settings.brandColors.update');
    });

    // ----------------------------------------
    // Team
    // ----------------------------------------
    Route::middleware('client.permission:manage_team')->group(function () {
        Route::get('/team', [TeamController::class, 'index'])->name('team');
        Route::post('/team/invite', [TeamController::class, 'invite'])->name('team.invite');
        Route::post('/team/{id}/role', [TeamController::class, 'updateRole'])->name('team.updateRole');
        Route::delete('/team/{id}', [TeamController::class, 'remove'])->name('team.remove');
        Route::post('/team/{id}/resend', [TeamController::class, 'resend'])->name('team.resend');
        Route::delete('/team/{id}/cancel', [TeamController::class, 'cancel'])->name('team.cancel');
    });

    // ----------------------------------------
    // Support
    // ----------------------------------------
    Route::get('/support', [SupportTicketController::class, 'index'])->name('support');
    Route::get('/support/create', [SupportTicketController::class, 'create'])->name('support.create');
    Route::post('/support', [SupportTicketController::class, 'store'])->name('support.store');
    Route::get('/support/{id}', [SupportTicketController::class, 'show'])->name('support.show');
    Route::post('/support/{id}/reply', [SupportTicketController::class, 'reply'])->name('support.reply');
    Route::post('/support/{id}/rate', [SupportTicketController::class, 'rate'])->name('support.rate');
});

// PROFILE ROUTES (Breeze)
Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

// ============================================
// ADMIN ROUTES
// ============================================

Route::middleware(['auth', 'admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/dashboard', [AdminController::class, 'dashboard'])->name('dashboard');

    Route::get('/clients', [AdminController::class, 'clients'])->name('clients');
    Route::get('/clients/export', [AdminController::class, 'exportClients'])->name('clients.export');
    Route::get('/clients/report', [AdminController::class, 'clientsPdfReport'])->name('clients.report');
    Route::post('/clients/{client}/impersonate', [AdminController::class, 'impersonate'])->name('clients.impersonate');
    Route::post('/clients/{client}/toggle-status', [AdminController::class, 'toggleClientStatus'])->name('clients.toggleStatus');
    Route::post('/stop-impersonating', [AdminController::class, 'stopImpersonating'])->name('stopImpersonating');

    Route::get('/content', [AdminController::class, 'content'])->name('content');
    Route::post('/content/bulk-action', [AdminController::class, 'bulkContentAction'])->name('content.bulkAction');
    Route::get('/content/{id}/edit', [AdminController::class, 'editContent'])->name('content.edit');
    Route::post('/content/{id}', [AdminController::class, 'updateContent'])->name('content.update');
    Route::delete('/content/{id}', [AdminController::class, 'deleteContent'])->name('content.delete');

    Route::get('/tickets', [AdminController::class, 'tickets'])->name('tickets');
    Route::get('/tickets/{id}', [AdminController::class, 'ticketShow'])->name('tickets.show');
    Route::post('/tickets/{id}/reply', [AdminController::class, 'ticketReply'])->name('tickets.reply');
    Route::post('/tickets/{id}/status', [AdminController::class, 'ticketUpdateStatus'])->name('tickets.updateStatus');
    Route::post('/tickets/{id}/notes', [AdminController::class, 'saveInternalNotes'])->name('tickets.notes');

    Route::get('/messages', [AdminController::class, 'messages'])->name('messages');
    Route::post('/messages/{message}/read', [AdminController::class, 'markMessageRead'])->name('messages.read');
    Route::post('/messages/{message}/replied', [AdminController::class, 'markMessageReplied'])->name('messages.replied');
    Route::delete('/messages/{message}', [AdminController::class, 'deleteMessage'])->name('messages.delete');

    Route::get('/payment-submissions', [AdminController::class, 'paymentSubmissions'])->name('payment-submissions');
    Route::post('/payment-submissions/{id}/approve', [AdminController::class, 'approvePaymentSubmission'])->name('payment-submissions.approve');
    Route::post('/payment-submissions/{id}/reject', [AdminController::class, 'rejectPaymentSubmission'])->name('payment-submissions.reject');

    Route::get('/testimonials', [AdminController::class, 'testimonials'])->name('testimonials');
    Route::post('/testimonials/{id}/approve', [AdminController::class, 'approveTestimonial'])->name('testimonials.approve');
    Route::post('/testimonials/{id}/reject', [AdminController::class, 'rejectTestimonial'])->name('testimonials.reject');
    Route::post('/testimonials/{id}/feature', [AdminController::class, 'toggleTestimonialFeatured'])->name('testimonials.feature');
    Route::delete('/testimonials/{id}', [AdminController::class, 'deleteTestimonial'])->name('testimonials.delete');

    Route::get('/case-studies', [AdminController::class, 'caseStudies'])->name('case-studies');
    Route::get('/case-studies/create', [AdminController::class, 'createCaseStudy'])->name('case-studies.create');
    Route::post('/case-studies', [AdminController::class, 'storeCaseStudy'])->name('case-studies.store');
    Route::get('/case-studies/{id}/edit', [AdminController::class, 'editCaseStudy'])->name('case-studies.edit');
    Route::post('/case-studies/{id}', [AdminController::class, 'updateCaseStudy'])->name('case-studies.update');
    Route::delete('/case-studies/{id}', [AdminController::class, 'deleteCaseStudy'])->name('case-studies.delete');
    Route::post('/case-studies/{id}/toggle-published', [AdminController::class, 'toggleCaseStudyPublished'])->name('case-studies.togglePublished');
    Route::post('/case-studies/{id}/toggle-featured', [AdminController::class, 'toggleCaseStudyFeatured'])->name('case-studies.toggleFeatured');

    Route::get('/referrals', [AdminController::class, 'referrals'])->name('referrals');
    Route::post('/referrals/{id}/pay', [AdminController::class, 'payReferralCommission'])->name('referrals.pay');
    Route::post('/referrals/{id}/toggle', [AdminController::class, 'toggleReferralStatus'])->name('referrals.toggle');

    Route::get('/blog', [BlogPostController::class, 'adminIndex'])->name('blog.index');
    Route::get('/blog/create', [BlogPostController::class, 'adminCreate'])->name('blog.create');
    Route::post('/blog', [BlogPostController::class, 'adminStore'])->name('blog.store');
    Route::get('/blog/{id}/edit', [BlogPostController::class, 'adminEdit'])->name('blog.edit');
    Route::post('/blog/{id}', [BlogPostController::class, 'adminUpdate'])->name('blog.update');
    Route::delete('/blog/{id}', [BlogPostController::class, 'adminDestroy'])->name('blog.destroy');
    Route::post('/blog/{id}/toggle', [BlogPostController::class, 'adminToggle'])->name('blog.toggle');
});

require __DIR__.'/auth.php';