import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, router } from '@inertiajs/react';
import WelcomeModal from '@/Components/WelcomeModal';
import OnboardingChecklist from '@/Components/OnboardingChecklist';
import { useState } from 'react';
import { Star, X } from 'lucide-react';

interface ContentItem {
    id: number;
    title: string;
    type: string;
    status: string;
    word_count: number;
    created_at: string;
}

interface Subscription {
    id: number;
    plan: string;
    price: number;
    status: string;
    renews_at: string | null;
}

interface PlanLimits {
    blogs: number;
    social: number;
    emails: number;
}

interface ThisMonth {
    blogs: number;
    social: number;
    emails: number;
}

interface Props {
    stats: {
        delivered: number;
        pending: number;
        total: number;
        words_written: number;
    };
    recentContent: ContentItem[];
    subscription: Subscription | null;
    planLimits: PlanLimits;
    thisMonth: ThisMonth;
    onboarding: {
        completed: boolean;
        welcomeSeen: boolean;
        steps: {
            has_requested_content: boolean;
            has_brand_voice: boolean;
            has_logo: boolean;
            has_viewed_reports: boolean;
        };
    };
    testimonial?: {
        published_content_count: number;
        existing: {
            status: 'pending' | 'approved' | 'rejected';
            content: string;
            rating: number | null;
        } | null;
    };
}

export default function Dashboard({
    stats,
    recentContent,
    subscription,
    planLimits,
    thisMonth,
    onboarding,
    testimonial,
}: Props) {
    const [showWelcome, setShowWelcome] = useState(!onboarding.welcomeSeen && !onboarding.completed);

    const statCards = [
        {
            label: 'Content Delivered',
            value: stats.delivered.toString(),
            change: 'Published & live',
            trend: 'up',
        },
        {
            label: 'Pending Review',
            value: stats.pending.toString(),
            change: stats.pending > 0 ? 'Needs your approval' : 'All caught up',
            trend: stats.pending > 0 ? 'neutral' : 'up',
        },
        {
            label: 'Total Content',
            value: stats.total.toString(),
            change: 'All-time pieces',
            trend: 'up',
        },
        {
            label: 'Words Written',
            value: stats.words_written.toLocaleString(),
            change: 'Across all content',
            trend: 'up',
        },
    ];

    const statusColors: Record<string, string> = {
        published: 'text-green-600 bg-green-50',
        review: 'text-amber-600 bg-amber-50',
        approved: 'text-blue-600 bg-blue-50',
        draft: 'text-verbena-muted bg-verbena-cream',
    };

    const statusLabels: Record<string, string> = {
        published: 'Published',
        review: 'In Review',
        approved: 'Approved',
        draft: 'Draft',
    };

    const typeLabels: Record<string, string> = {
        blog: 'Blog Post',
        social: 'Social Post',
        email: 'Email',
    };

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        const now = new Date();
        const diffHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
        if (diffHours < 1) return 'Just now';
        if (diffHours < 24) return `${diffHours}h ago`;
        const diffDays = Math.floor(diffHours / 24);
        if (diffDays === 1) return '1 day ago';
        return `${diffDays} days ago`;
    };

    const planName = subscription?.plan
        ? subscription.plan.charAt(0).toUpperCase() + subscription.plan.slice(1)
        : 'No Plan';
    const planPrice = subscription?.price || 0;
    const renewsAt = subscription?.renews_at
        ? new Date(subscription.renews_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
        : '—';

    const planFeatures = [
        planLimits.blogs > 0 && `${planLimits.blogs} blog${planLimits.blogs > 1 ? 's' : ''}/month`,
        planLimits.social > 0 && `${planLimits.social} social post${planLimits.social > 1 ? 's' : ''}`,
        planLimits.emails > 0 && `${planLimits.emails} email${planLimits.emails > 1 ? 's' : ''}`,
    ].filter(Boolean) as string[];

    const usageItems = [
        { label: 'Blog Posts', current: thisMonth.blogs, total: planLimits.blogs },
        { label: 'Social Posts', current: thisMonth.social, total: planLimits.social },
        { label: 'Emails', current: thisMonth.emails, total: planLimits.emails },
    ].filter((item) => item.total > 0);

    return (
        <AppLayout header={<h1 className="font-serif text-xl sm:text-2xl text-verbena-text">Dashboard</h1>}>
            <Head title="Dashboard — Verbena" />

            {showWelcome && <WelcomeModal onClose={() => setShowWelcome(false)} />}

            {!onboarding.completed && <OnboardingChecklist steps={onboarding.steps} />}

            <div className="mb-6 md:mb-8">
                <div className="font-mono text-xs uppercase tracking-widest text-verbena-gold mb-2">
                    Welcome back
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl text-verbena-text mb-2">
                    Here's your content overview.
                </h2>
                {subscription && (
                    <p className="text-sm md:text-base text-verbena-muted">
                        Your {planName} plan renews on {renewsAt}.
                    </p>
                )}
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6 md:mb-8">
                {statCards.map((stat, i) => (
                    <div
                        key={i}
                        className="bg-verbena-surface border border-verbena-border rounded-lg p-4 md:p-6 hover:border-verbena-gold transition"
                    >
                        <div className="font-mono text-[10px] md:text-xs uppercase tracking-widest text-verbena-muted mb-2 md:mb-3">
                            {stat.label}
                        </div>
                        <div className="font-serif text-2xl sm:text-3xl md:text-4xl text-verbena-text mb-1 md:mb-2">
                            {stat.value}
                        </div>
                        <div
                            className={`text-[10px] md:text-xs ${
                                stat.trend === 'up'
                                    ? 'text-green-600'
                                    : stat.trend === 'down'
                                    ? 'text-red-600'
                                    : 'text-verbena-muted'
                            }`}
                        >
                            {stat.change}
                        </div>
                    </div>
                ))}
            </div>

            {/* Two Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
                {/* Recent Content */}
                <div className="lg:col-span-2 bg-verbena-surface border border-verbena-border rounded-lg">
                    <div className="p-4 md:p-6 border-b border-verbena-border flex items-center justify-between">
                        <h3 className="font-serif text-lg md:text-2xl text-verbena-text">Recent Content</h3>
                        <Link
                            href="/content"
                            className="text-xs md:text-sm text-verbena-gold hover:text-verbena-gold-dark transition"
                        >
                            View all →
                        </Link>
                    </div>
                    {recentContent.length > 0 ? (
                        <div className="divide-y divide-verbena-border">
                            {recentContent.map((item) => (
                                <Link
                                    key={item.id}
                                    href={`/content/${item.id}`}
                                    className="block p-4 md:p-6 hover:bg-verbena-cream/50 transition"
                                >
                                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 sm:gap-4">
                                        <div className="flex-1 min-w-0">
                                            <div className="font-medium text-verbena-text mb-1 text-sm md:text-base truncate">
                                                {item.title}
                                            </div>
                                            <div className="flex items-center gap-3 text-xs">
                                                <span className="font-mono uppercase tracking-widest text-verbena-muted">
                                                    {typeLabels[item.type] || item.type}
                                                </span>
                                                <span className="text-verbena-muted">·</span>
                                                <span className="text-verbena-muted">{formatDate(item.created_at)}</span>
                                            </div>
                                        </div>
                                        <span
                                            className={`self-start text-xs px-2 py-1 rounded font-medium whitespace-nowrap ${
                                                statusColors[item.status] || statusColors['draft']
                                            }`}
                                        >
                                            {statusLabels[item.status] || item.status}
                                        </span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="p-8 md:p-12 text-center">
                            <p className="text-sm text-verbena-muted mb-4">No content yet.</p>
                            <Link
                                href="/content/create"
                                className="inline-block bg-verbena-gold text-verbena-dark px-5 py-2 rounded hover:bg-verbena-gold-dark transition text-xs md:text-sm"
                            >
                                + Request Content
                            </Link>
                        </div>
                    )}
                </div>

                {/* Sidebar */}
                <div className="space-y-4 md:space-y-6">
                    {/* Plan Card */}
                    {subscription && (
                        <div className="bg-verbena-dark text-verbena-cream rounded-lg p-4 md:p-6">
                            <div className="font-mono text-xs uppercase tracking-widest text-verbena-gold mb-2 md:mb-3">
                                Current Plan
                            </div>
                            <div className="font-serif text-2xl md:text-3xl mb-2">{planName}</div>
                            <div className="text-verbena-cream/60 text-xs md:text-sm mb-5 md:mb-6">
                                ${planPrice}/month · Renews {renewsAt}
                            </div>
                            {planFeatures.length > 0 && (
                                <div className="space-y-2 mb-5 md:mb-6 text-xs md:text-sm">
                                    {planFeatures.map((feature, i) => (
                                        <div key={i} className="flex items-center gap-2">
                                            <span className="text-verbena-gold">✓</span>
                                            <span className="text-verbena-cream/80">{feature}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                            <Link
                                href="/billing"
                                className="block text-center bg-verbena-gold text-verbena-dark px-4 py-2 rounded text-xs md:text-sm hover:bg-verbena-gold-dark transition"
                            >
                                Manage Plan
                            </Link>
                        </div>
                    )}

                    {/* This Month */}
                    {usageItems.length > 0 && (
                        <div className="bg-verbena-surface border border-verbena-border rounded-lg p-4 md:p-6">
                            <div className="font-mono text-xs uppercase tracking-widest text-verbena-muted mb-3 md:mb-4">
                                This Month
                            </div>
                            <div className="space-y-4">
                                {usageItems.map((item, i) => {
                                    const pct =
                                        item.total > 0
                                            ? Math.min(Math.round((item.current / item.total) * 100), 100)
                                            : 0;
                                    return (
                                        <div key={i}>
                                            <div className="flex justify-between text-xs md:text-sm mb-2">
                                                <span className="text-verbena-text">{item.label}</span>
                                                <span className="text-verbena-muted">
                                                    {item.current}/{item.total}
                                                </span>
                                            </div>
                                            <div className="h-1 bg-verbena-border rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-verbena-gold rounded-full"
                                                    style={{ width: `${pct}%` }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Testimonial CTA — full-width, below the two-column grid */}
            {testimonial && testimonial.published_content_count >= 1 && (
                <>
                    {(!testimonial.existing || testimonial.existing.status === 'rejected') && (
                        <TestimonialCTA existing={testimonial.existing} />
                    )}
                    {testimonial.existing?.status === 'pending' && (
                        <div className="mt-6 bg-amber-50 border border-amber-200 rounded-lg p-5">
                            <div className="font-mono text-xs uppercase tracking-widest text-amber-700 mb-2">
                                Testimonial pending
                            </div>
                            <p className="text-sm text-amber-800">
                                Your testimonial is under review. We'll notify you once it's approved.
                            </p>
                        </div>
                    )}
                    {testimonial.existing?.status === 'approved' && (
                        <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-5">
                            <div className="font-mono text-xs uppercase tracking-widest text-green-700 mb-2">
                                Testimonial live
                            </div>
                            <p className="text-sm text-green-800">
                                Thank you! Your testimonial is helping others discover Verbena.
                            </p>
                        </div>
                    )}
                </>
            )}
        </AppLayout>
    );
}

function TestimonialCTA({ existing }: { existing: Props['testimonial'] extends infer T ? (T extends { existing: infer E } ? E : never) : never }) {
    const [show, setShow] = useState(false);
    const [form, setForm] = useState({
        content: '',
        rating: 5,
        author_name: '',
        author_role: '',
        company_name: '',
    });
    const [processing, setProcessing] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setProcessing(true);
        router.post('/testimonials', form, {
            preserveScroll: true,
            onSuccess: () => {
                setShow(false);
                setForm({ content: '', rating: 5, author_name: '', author_role: '', company_name: '' });
            },
            onFinish: () => setProcessing(false),
        });
    };

    return (
        <div className="mt-6 bg-verbena-dark text-verbena-cream rounded-lg p-6 md:p-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <div className="font-mono text-xs uppercase tracking-widest text-verbena-gold mb-2">
                        Your Experience
                    </div>
                    <h3 className="font-serif text-2xl md:text-3xl mb-2">Enjoying Verbena?</h3>
                    <p className="text-sm text-verbena-cream/70">
                        {existing?.status === 'rejected'
                            ? 'Your previous submission was rejected. Try again with more detail.'
                            : 'Share your experience and help others discover us.'}
                    </p>
                </div>
                <button
                    onClick={() => setShow(true)}
                    className="bg-verbena-gold text-verbena-dark px-6 py-3 rounded hover:bg-verbena-gold-dark transition text-sm font-medium whitespace-nowrap"
                >
                    Share Testimonial
                </button>
            </div>

            {show && (
                <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-3 md:p-4">
                    <div className="bg-verbena-surface rounded-lg max-w-lg w-full max-h-[90vh] overflow-y-auto text-verbena-text">
                        <div className="p-5 border-b border-verbena-border flex items-center justify-between">
                            <h3 className="font-serif text-xl">Share Your Experience</h3>
                            <button
                                onClick={() => setShow(false)}
                                className="text-verbena-muted hover:text-verbena-text"
                            >
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-5 space-y-4">
                            <div>
                                <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">
                                    Rating
                                </label>
                                <div className="flex gap-1">
                                    {[1, 2, 3, 4, 5].map((n) => (
                                        <button
                                            key={n}
                                            type="button"
                                            onClick={() => setForm({ ...form, rating: n })}
                                        >
                                            <Star
                                                size={24}
                                                className={
                                                    n <= form.rating
                                                        ? 'fill-verbena-gold text-verbena-gold'
                                                        : 'text-verbena-border'
                                                }
                                            />
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">
                                    Your Story
                                </label>
                                <textarea
                                    rows={5}
                                    value={form.content}
                                    onChange={(e) => setForm({ ...form, content: e.target.value })}
                                    required
                                    minLength={20}
                                    maxLength={1000}
                                    placeholder="What has worked well? How has it helped your business?"
                                    className="w-full border border-verbena-border rounded px-3 py-2 bg-verbena-bg text-sm resize-none focus:border-verbena-gold focus:outline-none"
                                />
                                <div className="text-xs text-verbena-muted mt-1">
                                    {form.content.length}/1000 (min 20)
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div>
                                    <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">
                                        Your Name
                                    </label>
                                    <input
                                        type="text"
                                        value={form.author_name}
                                        onChange={(e) => setForm({ ...form, author_name: e.target.value })}
                                        required
                                        className="w-full border border-verbena-border rounded px-3 py-2 bg-verbena-bg text-sm focus:border-verbena-gold focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">
                                        Role
                                    </label>
                                    <input
                                        type="text"
                                        value={form.author_role}
                                        onChange={(e) => setForm({ ...form, author_role: e.target.value })}
                                        placeholder="Founder, CEO..."
                                        className="w-full border border-verbena-border rounded px-3 py-2 bg-verbena-bg text-sm focus:border-verbena-gold focus:outline-none"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">
                                    Company
                                </label>
                                <input
                                    type="text"
                                    value={form.company_name}
                                    onChange={(e) => setForm({ ...form, company_name: e.target.value })}
                                    className="w-full border border-verbena-border rounded px-3 py-2 bg-verbena-bg text-sm focus:border-verbena-gold focus:outline-none"
                                />
                            </div>

                            <div className="flex gap-2 pt-2">
                                <button
                                    type="submit"
                                    disabled={processing || form.content.length < 20}
                                    className="flex-1 bg-verbena-gold text-verbena-dark px-4 py-3 rounded hover:bg-verbena-gold-dark transition text-sm font-medium disabled:opacity-50"
                                >
                                    {processing ? 'Submitting...' : 'Submit Testimonial'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShow(false)}
                                    className="px-4 py-3 rounded border border-verbena-border text-sm hover:border-verbena-text transition"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}