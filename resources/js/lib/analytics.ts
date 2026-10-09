/**
 * Google Analytics 4 Event Tracker
 * Safe to call even if GA4 is not loaded (no-op fallback)
 */

declare global {
    interface Window {
        gtag?: (...args: any[]) => void;
    }
}

/**
 * Track a page view (auto-called by Inertia on route change)
 */
export function trackPageView(path: string, title?: string) {
    if (typeof window === 'undefined' || !window.gtag) return;

    window.gtag('event', 'page_view', {
        page_path: path,
        page_title: title || document.title,
    });
}

/**
 * Track a generic event
 */
export function trackEvent(
    eventName: string,
    params?: Record<string, any>
) {
    if (typeof window === 'undefined' || !window.gtag) return;

    window.gtag('event', eventName, params);
}

// ============================================
// PREDEFINED EVENTS (conversion tracking)
// ============================================

/**
 * User registered successfully
 */
export function trackRegister(method: string = 'email') {
    trackEvent('sign_up', { method });
}

/**
 * User logged in
 */
export function trackLogin(method: string = 'email') {
    trackEvent('login', { method });
}

/**
 * User requested AI content
 */
export function trackContentRequested(type: string) {
    trackEvent('content_requested', {
        content_type: type,
    });
}

/**
 * Content generated successfully
 */
export function trackContentGenerated(type: string, wordCount: number) {
    trackEvent('content_generated', {
        content_type: type,
        word_count: wordCount,
    });
}

/**
 * Content approved
 */
export function trackContentApproved() {
    trackEvent('content_approved');
}

/**
 * Content published
 */
export function trackContentPublished() {
    trackEvent('content_published');
}

/**
 * Subscription upgraded
 */
export function trackUpgrade(fromPlan: string | null, toPlan: string) {
    trackEvent('upgrade', {
        from_plan: fromPlan || 'none',
        to_plan: toPlan,
    });
}

/**
 * Subscription cancelled
 */
export function trackCancel(plan: string) {
    trackEvent('subscription_cancelled', {
        plan: plan,
    });
}

/**
 * Contact form submitted
 */
export function trackContactSubmit() {
    trackEvent('contact_form_submitted');
}

/**
 * Support ticket created
 */
export function trackSupportTicketCreated(priority: string) {
    trackEvent('support_ticket_created', {
        priority: priority,
    });
}

/**
 * Brand voice saved
 */
export function trackBrandVoiceSaved() {
    trackEvent('brand_voice_saved');
}

/**
 * Brand asset uploaded
 */
export function trackBrandAssetUploaded(assetType: string) {
    trackEvent('brand_asset_uploaded', {
        asset_type: assetType,
    });
}