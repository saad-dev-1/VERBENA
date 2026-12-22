<?php

use App\Http\Controllers\Admin;
use App\Http\Controllers\BillingController;
use App\Http\Controllers\BlogPostController;
use App\Http\Controllers\CaseStudyController;
use App\Http\Controllers\ClientErrorController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\ContentController;
use App\Http\Controllers\ContentGenerationController;
use App\Http\Controllers\ContentRequestController;
use App\Http\Controllers\CronController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DemoController;
use App\Http\Controllers\FileController;
use App\Http\Controllers\InvitationController;
use App\Http\Controllers\OnboardingController;
use App\Http\Controllers\PaymentSubmissionController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\PublicPageController;
use App\Http\Controllers\ReferralController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\SettingsController;
use App\Http\Controllers\SubscriptionController;
use App\Http\Controllers\SupportTicketController;
use App\Http\Controllers\TeamController;
use App\Http\Controllers\TestimonialController;
use Illuminate\Support\Facades\Route;

// ============================================
// PUBLIC ROUTES
// ============================================

Route::get('/', [PublicPageController::class, 'home'])->name('home');

Route::inertia('/services', 'Services')->name('services');
Route::inertia('/pricing', 'Pricing')->name('pricing');
Route::inertia('/about', 'About')->name('about');
Route::inertia('/contact', 'Contact')->name('contact');

Route::post('/contact', [ContactController::class, 'store'])
    ->middleware('throttle:contact-form')
    ->name('contact.store');

Route::get('/blog', [BlogPostController::class, 'index'])->name('blog');
Route::get('/blog/{slug}', [BlogPostController::class, 'show'])->name('blog.show');

Route::get('/case-studies', [CaseStudyController::class, 'index'])->name('case-studies');
Route::get('/case-studies/{slug}', [CaseStudyController::class, 'show'])->name('case-studies.show');

Route::inertia('/terms', 'Legal/Terms')->name('terms');
Route::inertia('/privacy', 'Legal/Privacy')->name('privacy');
Route::inertia('/refund', 'Legal/Refund')->name('refund');
Route::inertia('/cookies', 'Legal/Cookies')->name('cookies');

Route::get('/p/{slug}', [PublicPageController::class, 'content'])->name('public.content');

Route::get('/sitemap.xml', [PublicPageController::class, 'sitemap'])->name('sitemap');

// ============================================
// TEAM INVITATION (Public)
// ============================================

// Crashes in visitors' browsers, emailed to the owner
Route::post('/client-errors', [ClientErrorController::class, 'store'])->middleware('throttle:10,1')->name('client-errors');

// Daily jobs, called by Vercel Cron with a secret
Route::get('/cron/daily', [CronController::class, 'daily'])->middleware('throttle:10,1')->name('cron.daily');

// One-click demo accounts (live demo only)
Route::post('/demo/client', [DemoController::class, 'client'])->middleware('throttle:10,1')->name('demo.client');
Route::post('/demo/admin', [DemoController::class, 'admin'])->middleware('throttle:10,1')->name('demo.admin');

Route::get('/team/accept/{token}', [InvitationController::class, 'show'])->middleware('throttle:30,1')->name('team.accept');
Route::post('/team/accept/{token}', [InvitationController::class, 'accept'])->middleware('throttle:30,1')->name('team.accept.submit');

// ============================================
// AUTHENTICATED CLIENT ROUTES
// ============================================

Route::middleware(['auth', 'verified', 'client.access'])->group(function () {

    Route::post('/testimonials', [TestimonialController::class, 'store'])->middleware('throttle:submissions')->name('testimonials.store');
    Route::get('/referrals', [ReferralController::class, 'index'])->name('referrals');

    // ----------------------------------------
    // Dashboard
    // ----------------------------------------
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    Route::post('/onboarding/welcome-seen', [OnboardingController::class, 'markWelcomeSeen'])->name('onboarding.welcomeSeen');
    Route::post('/onboarding/complete', [OnboardingController::class, 'complete'])->name('onboarding.complete');

    // ----------------------------------------
    // Content — List (optimized columns)
    // ----------------------------------------
    Route::get('/content', [ContentController::class, 'index'])->name('content');

    // ----------------------------------------
    // Content — Create (permission)
    // ----------------------------------------
    Route::middleware('client.permission:create_content')->group(function () {
        Route::get('/content/create', [ContentGenerationController::class, 'create'])->name('content.create');

        Route::post('/content/generate', [ContentGenerationController::class, 'store'])
            ->middleware('throttle:ai-generation')
            ->name('content.generate');

        Route::post('/content/{content}/request-changes', [ContentGenerationController::class, 'requestChanges'])
            ->middleware('throttle:submissions')->name('content.requestChanges');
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
    Route::get('/requests', [ContentRequestController::class, 'index'])->name('requests');

    Route::get('/requests/{contentRequest}', [ContentRequestController::class, 'show'])->name('requests.show');

    Route::get('/requests/{contentRequest}/status', [ContentRequestController::class, 'status'])->name('requests.status');

    // Serverless hosts: the request page asks for the draft here.
    Route::post('/requests/{contentRequest}/generate', [ContentRequestController::class, 'generate'])
        ->middleware('throttle:20,1')
        ->name('requests.generate');

    // ----------------------------------------
    // Content Detail
    // ----------------------------------------
    Route::get('/content/{content}', [ContentController::class, 'show'])->name('content.show');

    // ----------------------------------------
    // Reports
    // ----------------------------------------
    Route::get('/reports', [ReportController::class, 'index'])->name('reports');

    // ----------------------------------------
    // Billing
    // ----------------------------------------
    Route::middleware('client.permission:manage_billing')->group(function () {
        Route::get('/billing', [BillingController::class, 'index'])->name('billing');

        Route::post('/billing/upgrade', [SubscriptionController::class, 'upgrade'])->middleware('throttle:submissions')->name('billing.upgrade');
        Route::post('/billing/cancel', [SubscriptionController::class, 'cancel'])->name('billing.cancel');
        Route::post('/billing/resume', [SubscriptionController::class, 'resume'])->name('billing.resume');
        Route::get('/billing/invoices/{invoice}/download', [BillingController::class, 'downloadInvoice'])->name('billing.invoice.download');

        Route::post('/billing/payment-submissions', [PaymentSubmissionController::class, 'store'])->middleware('throttle:submissions')->name('billing.payment-submissions.store');
        Route::get('/billing/payment-submissions', [PaymentSubmissionController::class, 'index'])->name('billing.payment-submissions.index');
    });

    // ----------------------------------------
    // Settings
    // ----------------------------------------
    Route::get('/settings', [SettingsController::class, 'index'])->name('settings');

    Route::post('/settings/profile', [SettingsController::class, 'updateProfile'])->middleware('throttle:sensitive')->name('settings.profile');
    Route::post('/settings/password', [SettingsController::class, 'updatePassword'])->middleware('throttle:sensitive')->name('settings.password');
    Route::post('/settings/notifications', [SettingsController::class, 'updateNotifications'])->name('settings.notifications');

    Route::middleware('client.permission:manage_brand')->group(function () {
        Route::post('/settings/brand', [SettingsController::class, 'updateBrand'])->name('settings.brand');
        Route::post('/settings/logo', [SettingsController::class, 'uploadLogo'])->middleware('throttle:submissions')->name('settings.logo.upload');
        Route::delete('/settings/logo', [SettingsController::class, 'deleteLogo'])->name('settings.logo.delete');
        Route::post('/settings/style-guide', [SettingsController::class, 'uploadStyleGuide'])->middleware('throttle:submissions')->name('settings.styleGuide.upload');
        Route::delete('/settings/style-guide', [SettingsController::class, 'deleteStyleGuide'])->name('settings.styleGuide.delete');
        Route::post('/settings/brand-colors', [SettingsController::class, 'updateBrandColors'])->name('settings.brandColors.update');
    });

    // ----------------------------------------
    // Team
    // ----------------------------------------
    Route::middleware('client.permission:manage_team')->group(function () {
        Route::get('/team', [TeamController::class, 'index'])->name('team');
        Route::post('/team/invite', [TeamController::class, 'invite'])->middleware('throttle:submissions')->name('team.invite');
        Route::post('/team/{id}/role', [TeamController::class, 'updateRole'])->name('team.updateRole');
        Route::delete('/team/{id}', [TeamController::class, 'remove'])->name('team.remove');
        Route::post('/team/{id}/resend', [TeamController::class, 'resend'])->middleware('throttle:submissions')->name('team.resend');
        Route::delete('/team/{id}/cancel', [TeamController::class, 'cancel'])->name('team.cancel');
    });

    // ----------------------------------------
    // Support
    // ----------------------------------------
    Route::get('/support', [SupportTicketController::class, 'index'])->name('support');
    Route::get('/support/create', [SupportTicketController::class, 'create'])->name('support.create');
    Route::post('/support', [SupportTicketController::class, 'store'])->middleware('throttle:submissions')->name('support.store');
    Route::get('/support/{id}', [SupportTicketController::class, 'show'])->name('support.show');
    Route::post('/support/{id}/reply', [SupportTicketController::class, 'reply'])->middleware('throttle:submissions')->name('support.reply');
    Route::post('/support/{id}/rate', [SupportTicketController::class, 'rate'])->name('support.rate');
});

// PROFILE ROUTES (Breeze)
Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->middleware('throttle:sensitive')->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->middleware('throttle:sensitive')->name('profile.destroy');

    // Private client documents: the controller checks who may see each one.
    Route::get('/files/payment-proofs/{submission}', [FileController::class, 'paymentProof'])->name('files.paymentProof');
    Route::get('/files/style-guide/{client?}', [FileController::class, 'styleGuide'])->name('files.styleGuide');
    Route::get('/files/logo/{client?}', [FileController::class, 'logo'])->name('files.logo');
    Route::get('/files/ticket-attachments/{reply}', [FileController::class, 'ticketAttachment'])->name('files.ticketAttachment');
});

// ============================================
// ADMIN ROUTES
// ============================================

Route::post('/admin/stop-impersonating', [Admin\ClientController::class, 'stopImpersonating'])
    ->middleware('auth')
    ->name('admin.stopImpersonating');

Route::middleware(['auth', 'verified', 'admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/dashboard', [Admin\DashboardController::class, 'dashboard'])->name('dashboard');

    Route::get('/clients', [Admin\ClientController::class, 'clients'])->name('clients');
    Route::get('/clients/export', [Admin\ClientController::class, 'exportClients'])->name('clients.export');
    Route::get('/clients/report', [Admin\ClientController::class, 'clientsPdfReport'])->name('clients.report');
    Route::post('/clients/{client}/impersonate', [Admin\ClientController::class, 'impersonate'])->name('clients.impersonate');
    Route::post('/clients/{client}/toggle-status', [Admin\ClientController::class, 'toggleClientStatus'])->name('clients.toggleStatus');

    Route::get('/content', [Admin\ContentController::class, 'content'])->name('content');
    Route::post('/content/bulk-action', [Admin\ContentController::class, 'bulkContentAction'])->name('content.bulkAction');
    Route::get('/content/{id}/edit', [Admin\ContentController::class, 'editContent'])->name('content.edit');
    Route::post('/content/{id}', [Admin\ContentController::class, 'updateContent'])->name('content.update');
    Route::delete('/content/{id}', [Admin\ContentController::class, 'deleteContent'])->name('content.delete');

    Route::get('/tickets', [Admin\TicketController::class, 'tickets'])->name('tickets');
    Route::get('/tickets/{id}', [Admin\TicketController::class, 'ticketShow'])->name('tickets.show');
    Route::post('/tickets/{id}/reply', [Admin\TicketController::class, 'ticketReply'])->name('tickets.reply');
    Route::post('/tickets/{id}/status', [Admin\TicketController::class, 'ticketUpdateStatus'])->name('tickets.updateStatus');
    Route::post('/tickets/{id}/notes', [Admin\TicketController::class, 'saveInternalNotes'])->name('tickets.notes');

    Route::get('/messages', [Admin\MessageController::class, 'messages'])->name('messages');
    Route::post('/messages/{message}/read', [Admin\MessageController::class, 'markMessageRead'])->name('messages.read');
    Route::post('/messages/{message}/replied', [Admin\MessageController::class, 'markMessageReplied'])->name('messages.replied');
    Route::delete('/messages/{message}', [Admin\MessageController::class, 'deleteMessage'])->name('messages.delete');

    Route::get('/payment-submissions', [Admin\PaymentSubmissionController::class, 'paymentSubmissions'])->name('payment-submissions');
    Route::post('/payment-submissions/{id}/approve', [Admin\PaymentSubmissionController::class, 'approvePaymentSubmission'])->name('payment-submissions.approve');
    Route::post('/payment-submissions/{id}/reject', [Admin\PaymentSubmissionController::class, 'rejectPaymentSubmission'])->name('payment-submissions.reject');

    Route::get('/testimonials', [Admin\TestimonialController::class, 'testimonials'])->name('testimonials');
    Route::post('/testimonials/{id}/approve', [Admin\TestimonialController::class, 'approveTestimonial'])->name('testimonials.approve');
    Route::post('/testimonials/{id}/reject', [Admin\TestimonialController::class, 'rejectTestimonial'])->name('testimonials.reject');
    Route::post('/testimonials/{id}/feature', [Admin\TestimonialController::class, 'toggleTestimonialFeatured'])->name('testimonials.feature');
    Route::delete('/testimonials/{id}', [Admin\TestimonialController::class, 'deleteTestimonial'])->name('testimonials.delete');

    Route::get('/case-studies', [Admin\CaseStudyController::class, 'caseStudies'])->name('case-studies');
    Route::get('/case-studies/create', [Admin\CaseStudyController::class, 'createCaseStudy'])->name('case-studies.create');
    Route::post('/case-studies', [Admin\CaseStudyController::class, 'storeCaseStudy'])->name('case-studies.store');
    Route::get('/case-studies/{id}/edit', [Admin\CaseStudyController::class, 'editCaseStudy'])->name('case-studies.edit');
    Route::post('/case-studies/{id}', [Admin\CaseStudyController::class, 'updateCaseStudy'])->name('case-studies.update');
    Route::delete('/case-studies/{id}', [Admin\CaseStudyController::class, 'deleteCaseStudy'])->name('case-studies.delete');
    Route::post('/case-studies/{id}/toggle-published', [Admin\CaseStudyController::class, 'toggleCaseStudyPublished'])->name('case-studies.togglePublished');
    Route::post('/case-studies/{id}/toggle-featured', [Admin\CaseStudyController::class, 'toggleCaseStudyFeatured'])->name('case-studies.toggleFeatured');

    Route::get('/referrals', [Admin\ReferralController::class, 'referrals'])->name('referrals');
    Route::post('/referrals/{id}/pay', [Admin\ReferralController::class, 'payReferralCommission'])->name('referrals.pay');
    Route::post('/referrals/{id}/toggle', [Admin\ReferralController::class, 'toggleReferralStatus'])->name('referrals.toggle');

    Route::get('/blog', [BlogPostController::class, 'adminIndex'])->name('blog.index');
    Route::get('/blog/create', [BlogPostController::class, 'adminCreate'])->name('blog.create');
    Route::post('/blog', [BlogPostController::class, 'adminStore'])->name('blog.store');
    Route::get('/blog/{id}/edit', [BlogPostController::class, 'adminEdit'])->name('blog.edit');
    Route::post('/blog/{id}', [BlogPostController::class, 'adminUpdate'])->name('blog.update');
    Route::delete('/blog/{id}', [BlogPostController::class, 'adminDestroy'])->name('blog.destroy');
    Route::post('/blog/{id}/toggle', [BlogPostController::class, 'adminToggle'])->name('blog.toggle');
});

require __DIR__.'/auth.php';
