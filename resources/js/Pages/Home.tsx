import PublicLayout from '@/Layouts/PublicLayout';
import { Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import SEO from '@/Components/SEO';
import HeroVisual from '@/Components/HeroVisual';
import DashboardMockup from '@/Components/DashboardMockup';
import { Lock, Star } from 'lucide-react';

function TypingHeadline() {
    const words = ['work.', 'convert.', 'rank.', 'sell.'];
    const [display, setDisplay] = useState('');
    const [wordIndex, setWordIndex] = useState(0);
    const [charIndex, setCharIndex] = useState(0);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        const currentWord = words[wordIndex];
        const speed = isDeleting ? 50 : 100;

        const timer = setTimeout(() => {
            if (!isDeleting) {
                if (charIndex < currentWord.length) {
                    setDisplay(currentWord.substring(0, charIndex + 1));
                    setCharIndex(charIndex + 1);
                } else {
                    setTimeout(() => setIsDeleting(true), 1500);
                }
            } else {
                if (charIndex > 0) {
                    setDisplay(currentWord.substring(0, charIndex - 1));
                    setCharIndex(charIndex - 1);
                } else {
                    setIsDeleting(false);
                    setWordIndex((wordIndex + 1) % words.length);
                }
            }
        }, speed);

        return () => clearTimeout(timer);
    }, [charIndex, isDeleting, wordIndex]);

    return (
        <span className="text-verbena-gold">
            {display}
            <span className="animate-pulse-bg">|</span>
        </span>
    );
}

interface Props {
    canLogin: boolean;
    canRegister: boolean;
    laravelVersion: string;
    phpVersion: string;
    testimonials?: Array<{
        id: number;
        content: string;
        rating: number | null;
        author_name: string;
        author_role: string | null;
        company_name: string | null;
        is_featured: boolean;
    }>;
    featuredCaseStudies?: Array<{
        id: number;
        title: string;
        slug: string;
        industry: string | null;
        excerpt: string | null;
        results: { label: string; value: string }[] | null;
    }>;
}

export default function Home({
    testimonials = [],
    featuredCaseStudies = [],
}: Props) {
    return (
        <PublicLayout>
            <SEO
                title="AI-Native Content Studio for Modern Businesses"
                description="Verbena writes blogs, social media, and emails for businesses that want measurable growth. AI speed. Human craft."
                keywords="AI content studio, content marketing, blog writing, SaaS content"
            />

            {/* HERO */}
            <section className="bg-dark-premium grain-overlay text-verbena-cream relative overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 sm:pt-16 sm:pb-24 md:pt-20 md:pb-28 lg:pt-24 lg:pb-32 relative z-10">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
                        <div className="lg:col-span-7">
                            <div className="flex items-center gap-3 mb-6 md:mb-8">
                                <span className="w-8 h-px bg-verbena-gold" />
                                <span className="font-mono text-xs uppercase tracking-[0.25em] text-verbena-gold">
                                    AI-Native Content Studio
                                </span>
                            </div>
                            <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-[5.5rem] leading-[1.02] mb-6 md:mb-8 max-w-[720px] tracking-[-0.025em]">
                                Words that <TypingHeadline />
                            </h1>
                            <p className="text-base sm:text-lg md:text-xl text-verbena-cream/70 max-w-xl mb-10 md:mb-12 leading-[1.5]">
                                We write blogs, social media, and emails for businesses that want measurable growth. AI speed, human craft.
                            </p>
                            <div className="flex flex-col sm:flex-row flex-wrap gap-3 md:gap-4">
                                <Link
                                    href="/register"
                                    className="btn-premium bg-verbena-gold text-verbena-cream px-6 md:px-8 py-3.5 md:py-4 rounded-md hover:bg-verbena-gold-dark transition-all duration-300 hover:shadow-xl hover:shadow-verbena-gold/20 text-center text-sm md:text-base font-medium"
                                >
                                    Book a Free Content Audit
                                </Link>
                                <Link
                                    href="/services"
                                    className="border border-verbena-cream/20 text-verbena-cream px-6 md:px-8 py-3.5 md:py-4 rounded-md hover:border-verbena-cream/50 hover:bg-verbena-cream/5 transition-all duration-300 text-center text-sm md:text-base"
                                >
                                    View Services
                                </Link>
                            </div>
                        </div>

                        <div className="lg:col-span-5 flex justify-center lg:justify-end lg:pr-4 xl:pr-8">
                            <HeroVisual />
                        </div>
                    </div>

                    <div className="mt-12 md:mt-16 pt-8 md:pt-10 border-t border-verbena-cream/10 flex flex-wrap items-center gap-x-8 gap-y-4">
                        <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-verbena-cream/40">
                            Powered by
                        </span>
                        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                            {['GPT-4o', 'Claude', 'Gemini', 'Custom Models'].map((tool, i) => (
                                <div
                                    key={i}
                                    className="font-serif text-sm md:text-base text-verbena-cream/50 hover:text-verbena-cream/80 transition-colors duration-300"
                                >
                                    {tool}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* PRODUCT PREVIEW */}
            <section className="bg-verbena-bg relative">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 md:pt-24">
                    <div className="text-center mb-10 md:mb-14">
                        <div className="flex items-center justify-center gap-3 mb-4">
                            <span className="w-8 h-px bg-verbena-gold/40" />
                            <span className="font-mono text-xs uppercase tracking-[0.25em] text-verbena-gold">
                                Inside Verbena
                            </span>
                            <span className="w-8 h-px bg-verbena-gold/40" />
                        </div>
                        <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl text-verbena-text mb-4 tracking-[-0.02em]">
                            Your content command center.
                        </h2>
                        <p className="text-base md:text-lg text-verbena-muted max-w-2xl mx-auto leading-[1.7]">
                            Track content, approve drafts, download reports — all in one place.
                        </p>
                    </div>

                    <div className="relative">
                        <div className="absolute inset-x-8 -top-4 h-32 bg-verbena-gold/5 blur-3xl pointer-events-none" />

                        <div className="relative rounded-lg overflow-hidden border border-verbena-border shadow-2xl shadow-verbena-shadow-lg bg-verbena-surface">
                            <div className="bg-verbena-cream border-b border-verbena-border px-4 py-3 flex items-center gap-3">
                                <div className="flex items-center gap-1.5">
                                    <div className="w-3 h-3 rounded-full bg-[#FF5F57]" />
                                    <div className="w-3 h-3 rounded-full bg-[#FEBC2E]" />
                                    <div className="w-3 h-3 rounded-full bg-[#28C840]" />
                                </div>
                                <div className="flex-1 flex justify-center">
                                    <div className="bg-verbena-bg border border-verbena-border rounded-md px-4 py-1 text-xs text-verbena-muted font-mono flex items-center gap-2">
                                        <Lock size={14} className="text-verbena-gold" />
                                        app.verbena.studio/dashboard
                                    </div>
                                </div>
                            </div>

                            <DashboardMockup />
                        </div>
                    </div>
                </div>

                <div className="h-16 md:h-24"></div>
            </section>

            {/* FACTS BAR */}
            <section className="bg-verbena-cream border-y border-verbena-border">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
                    <div className="flex items-center justify-center gap-4 mb-8 md:mb-12">
                        <span className="w-12 h-px bg-verbena-gold/40" />
                        <span className="font-mono text-xs uppercase tracking-[0.25em] text-verbena-muted">
                            The Verbena Standard
                        </span>
                        <span className="w-12 h-px bg-verbena-gold/40" />
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
                        {[
                            { value: '7 days', label: 'First Delivery' },
                            { value: '$400', label: 'Starting Plan' },
                            { value: '100%', label: 'Human Reviewed' },
                            { value: '2026', label: 'Founded' },
                        ].map((item, i) => (
                            <div key={i} className="text-center group">
                                <div className="font-serif text-3xl sm:text-4xl md:text-5xl text-verbena-text mb-2 group-hover:text-verbena-gold transition-colors duration-300">
                                    {item.value}
                                </div>
                                <div className="font-mono text-[10px] md:text-xs uppercase tracking-[0.2em] text-verbena-muted">
                                    {item.label}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* PROBLEM */}
            <section className="bg-verbena-surface">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
                    <div className="max-w-3xl mb-12 md:mb-16">
                        <div className="font-mono text-xs uppercase tracking-[0.25em] text-verbena-gold mb-4">
                            The Problem
                        </div>
                        <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-verbena-text mb-4 md:mb-6 leading-tight tracking-[-0.02em]">
                            Most content fills space. Not converts.
                        </h2>
                        <p className="text-base md:text-lg text-verbena-muted leading-[1.7]">
                            Businesses waste thousands on content that doesn't move the needle. Here's why.
                        </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
                        {[
                            { title: 'Slow Output', body: 'Waiting weeks for a single blog post. By the time it publishes, the trend is gone.' },
                            { title: 'High Cost', body: 'Agencies charge $500+ per post. Freelancers vanish mid-project. Quality is a gamble.' },
                            { title: 'Low ROI', body: 'Content gets published and forgotten. No ranking, no traffic, no leads. Just noise.' },
                        ].map((item, i) => (
                            <div
                                key={i}
                                className="card-premium border border-verbena-border rounded-lg p-6 md:p-8 hover:border-verbena-gold/40 hover:shadow-lg hover:shadow-verbena-shadow-lg"
                            >
                                <div className="font-mono text-xs text-verbena-gold mb-4 tracking-widest">
                                    0{i + 1}
                                </div>
                                <h3 className="font-sans font-semibold text-lg md:text-xl text-verbena-text mb-3">
                                    {item.title}
                                </h3>
                                <p className="text-sm md:text-base text-verbena-muted leading-[1.7]">{item.body}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* SOLUTION */}
            <section className="bg-verbena-cream">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
                    <div className="max-w-3xl mb-12 md:mb-16">
                        <div className="font-mono text-xs uppercase tracking-[0.25em] text-verbena-gold mb-4">
                            Our Solution
                        </div>
                        <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-verbena-text mb-4 md:mb-6 leading-tight tracking-[-0.02em]">
                            AI speed. Human craft.
                        </h2>
                        <p className="text-base md:text-lg text-verbena-muted leading-[1.7]">
                            We combine the best of both — AI agents do the heavy lifting, humans ensure quality.
                        </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
                        {[
                            { step: 'Research', body: 'We study your industry, audience, and competitors. Every word is grounded in data.' },
                            { step: 'Create', body: 'AI agents draft. Human editors refine. Your brand voice, at scale.' },
                            { step: 'Deliver', body: 'Publish-ready content, delivered on schedule. Every single month.' },
                        ].map((item, i) => (
                            <div key={i}>
                                <div className="font-mono text-xs uppercase tracking-[0.25em] text-verbena-gold mb-4">
                                    Step {i + 1}
                                </div>
                                <h3 className="font-serif text-2xl md:text-3xl text-verbena-text mb-4 tracking-[-0.02em]">
                                    {item.step}
                                </h3>
                                <div className="w-12 h-px bg-verbena-gold mb-4" />
                                <p className="text-sm md:text-base text-verbena-muted leading-[1.7]">{item.body}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* SERVICES */}
            <section className="bg-verbena-surface">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
                    <div className="max-w-3xl mb-12 md:mb-16">
                        <div className="font-mono text-xs uppercase tracking-[0.25em] text-verbena-gold mb-4">
                            Services
                        </div>
                        <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-verbena-text mb-4 md:mb-6 leading-tight tracking-[-0.02em]">
                            Everything you need. Nothing you don't.
                        </h2>
                        <p className="text-base md:text-lg text-verbena-muted leading-[1.7]">
                            Three services. One studio. Zero hassle.
                        </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
                        {[
                            {
                                title: 'Blog Posts',
                                price: 'From $50/post',
                                body: 'SEO-optimized articles that rank on Google and convert readers into customers.',
                                features: ['1,000-2,000 words', 'Keyword research', 'SEO optimization', 'Publish-ready'],
                            },
                            {
                                title: 'Social Media',
                                price: 'From $300/month',
                                body: 'Consistent, on-brand posts for LinkedIn, Instagram, and Twitter. Built from your blog content.',
                                features: ['20-40 posts/month', 'Platform-optimized', 'Scheduling included', 'Brand voice matched'],
                            },
                            {
                                title: 'Email Newsletters',
                                price: 'From $200/month',
                                body: 'Engaging emails that nurture your audience and drive repeat business.',
                                features: ['2-4 emails/month', 'Subject line A/B', 'List segmentation', 'Performance tracking'],
                            },
                        ].map((item, i) => (
                            <div
                                key={i}
                                className="card-premium border border-verbena-border rounded-lg p-6 md:p-8 hover:border-verbena-gold/40 hover:shadow-lg hover:shadow-verbena-shadow-lg flex flex-col"
                            >
                                <div className="font-mono text-xs uppercase tracking-[0.2em] text-verbena-gold mb-4">
                                    {item.price}
                                </div>
                                <h3 className="font-serif text-2xl md:text-3xl text-verbena-text mb-4 tracking-[-0.02em]">
                                    {item.title}
                                </h3>
                                <p className="text-sm md:text-base text-verbena-muted mb-6 flex-grow leading-[1.7]">
                                    {item.body}
                                </p>
                                <ul className="space-y-2 mb-6">
                                    {item.features.map((f, j) => (
                                        <li key={j} className="text-xs md:text-sm text-verbena-text flex items-center gap-2">
                                            <span className="text-verbena-gold">✓</span>
                                            {f}
                                        </li>
                                    ))}
                                </ul>
                                <Link
                                    href="/services"
                                    className="text-sm text-verbena-gold hover:text-verbena-gold-dark transition-colors duration-300 font-medium"
                                >
                                    Learn more →
                                </Link>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* PROCESS */}
            <section className="bg-dark-premium grain-overlay text-verbena-cream">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 relative z-10">
                    <div className="max-w-3xl mb-12 md:mb-16">
                        <div className="font-mono text-xs uppercase tracking-[0.25em] text-verbena-gold mb-4">
                            Our Process
                        </div>
                        <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl mb-4 md:mb-6 leading-tight tracking-[-0.02em]">
                            Live in 7 days.
                        </h2>
                        <p className="text-base md:text-lg text-verbena-cream/70 leading-[1.7]">
                            From first call to first deliverable — under a week.
                        </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
                        {[
                            { day: 'Day 0', title: 'Discovery Call', body: '15-minute call. We learn your business, audience, and goals.' },
                            { day: 'Day 1-2', title: 'Strategy', body: 'Keyword research, content plan, and brand voice setup.' },
                            { day: 'Day 3-5', title: 'Creation', body: 'AI agents draft. Human editors refine. Every word matters.' },
                            { day: 'Day 6-7', title: 'Delivery', body: 'Publish-ready content in your inbox. Review and go live.' },
                        ].map((item, i) => (
                            <div key={i} className="border-t border-verbena-cream/20 pt-6">
                                <div className="font-mono text-xs uppercase tracking-[0.2em] text-verbena-gold mb-3">
                                    {item.day}
                                </div>
                                <h3 className="font-serif text-xl md:text-2xl mb-3 tracking-[-0.02em]">
                                    {item.title}
                                </h3>
                                <p className="text-xs md:text-sm text-verbena-cream/60 leading-[1.7]">
                                    {item.body}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* TESTIMONIALS */}
            {testimonials.length > 0 && (
                <section className="bg-verbena-cream">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
                        <div className="max-w-3xl mb-12 md:mb-16">
                            <div className="font-mono text-xs uppercase tracking-[0.25em] text-verbena-gold mb-4">
                                What Clients Say
                            </div>
                            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-verbena-text mb-4 md:mb-6 leading-tight tracking-[-0.02em]">
                                Trusted by growing businesses.
                            </h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {testimonials.map((t) => (
                                <div key={t.id} className="bg-verbena-surface border border-verbena-border rounded-lg p-6 md:p-7 flex flex-col">
                                    {t.rating && (
                                        <div className="flex gap-0.5 mb-4">
                                            {[1, 2, 3, 4, 5].map((n) => (
                                                <Star
                                                    key={n}
                                                    size={14}
                                                    className={n <= t.rating! ? 'fill-verbena-gold text-verbena-gold' : 'text-verbena-border'}
                                                />
                                            ))}
                                        </div>
                                    )}
                                    <p className="text-verbena-text mb-6 leading-[1.7] flex-1">
                                        "{t.content}"
                                    </p>
                                    <div className="pt-4 border-t border-verbena-border">
                                        <div className="font-medium text-verbena-text text-sm">{t.author_name}</div>
                                        <div className="text-xs text-verbena-muted">
                                            {[t.author_role, t.company_name].filter(Boolean).join(' · ')}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* FEATURED CASE STUDIES */}
            {featuredCaseStudies.length > 0 && (
                <section className="bg-verbena-surface">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
                        <div className="max-w-3xl mb-12 md:mb-16">
                            <div className="font-mono text-xs uppercase tracking-[0.25em] text-verbena-gold mb-4">
                                Case Studies
                            </div>
                            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-verbena-text mb-4 md:mb-6 leading-tight tracking-[-0.02em]">
                                Real outcomes, real growth.
                            </h2>
                            <p className="text-base md:text-lg text-verbena-muted leading-[1.7]">
                                Explore how businesses like yours are scaling with Verbena.
                            </p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                            {featuredCaseStudies.map((cs) => (
                                <Link
                                    key={cs.id}
                                    href={`/case-studies/${cs.slug}`}
                                    className="group bg-verbena-cream border border-verbena-border rounded-lg p-6 md:p-7 hover:border-verbena-gold transition flex flex-col"
                                >
                                    {cs.industry && (
                                        <div className="font-mono text-xs uppercase tracking-widest text-verbena-gold mb-3">
                                            {cs.industry}
                                        </div>
                                    )}
                                    <h3 className="font-serif text-xl md:text-2xl text-verbena-text mb-3 group-hover:text-verbena-gold-dark transition leading-tight tracking-[-0.02em]">
                                        {cs.title}
                                    </h3>
                                    {cs.excerpt && (
                                        <p className="text-sm text-verbena-muted mb-5 leading-[1.7] flex-1">{cs.excerpt}</p>
                                    )}
                                    {cs.results && cs.results.length > 0 && (
                                        <div className="flex gap-4 mb-4">
                                            {cs.results.slice(0, 2).map((r, i) => (
                                                <div key={i}>
                                                    <div className="font-serif text-2xl text-verbena-gold">{r.value}</div>
                                                    <div className="text-xs text-verbena-muted">{r.label}</div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                    <div className="text-xs text-verbena-gold group-hover:translate-x-1 transition-transform">
                                        Read more →
                                    </div>
                                </Link>
                            ))}
                        </div>
                        <div className="mt-10 text-center">
                            <Link href="/case-studies" className="inline-flex items-center gap-2 text-sm text-verbena-gold hover:text-verbena-gold-dark transition font-medium">
                                View all case studies →
                            </Link>
                        </div>
                    </div>
                </section>
            )}

            {/* PRICING */}
            <section className="bg-verbena-cream">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
                    <div className="max-w-3xl mb-12 md:mb-16">
                        <div className="font-mono text-xs uppercase tracking-[0.25em] text-verbena-gold mb-4">
                            Pricing
                        </div>
                        <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-verbena-text mb-4 md:mb-6 leading-tight tracking-[-0.02em]">
                            Simple. Transparent. Fair.
                        </h2>
                        <p className="text-base md:text-lg text-verbena-muted leading-[1.7]">
                            No hidden fees. No long-term contracts. Cancel anytime.
                        </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
                        {[
                            {
                                name: 'Starter',
                                price: '$400',
                                tagline: 'For small businesses testing content.',
                                features: ['2 blog posts/month', '10 social posts/month', 'Basic keyword research', 'Email support'],
                                popular: false,
                            },
                            {
                                name: 'Growth',
                                price: '$800',
                                tagline: 'For growing businesses ready to scale.',
                                features: ['4 blog posts/month', '20 social posts/month', '2 emails/month', 'SEO optimization', 'Monthly reports', 'Priority support'],
                                popular: true,
                            },
                            {
                                name: 'Premium',
                                price: '$1,500',
                                tagline: 'For businesses that want full content coverage.',
                                features: ['8 blog posts/month', '40 social posts/month', '4 emails/month', 'Full SEO + strategy', 'Bi-weekly reports', 'Dedicated Slack channel'],
                                popular: false,
                            },
                        ].map((tier, i) => (
                            <div
                                key={i}
                                className={`rounded-lg p-6 md:p-8 flex flex-col transition-all duration-500 ${
                                    tier.popular
                                        ? 'bg-dark-premium grain-overlay text-verbena-cream border-2 border-verbena-gold relative md:scale-[1.02] md:z-10 shadow-2xl shadow-verbena-gold/10'
                                        : 'bg-verbena-surface border border-verbena-border hover:border-verbena-gold/40 hover:-translate-y-1 hover:shadow-lg hover:shadow-verbena-shadow-lg'
                                }`}
                            >
                                {tier.popular && (
                                    <div className="absolute -top-3 left-6 md:left-8 bg-verbena-gold text-verbena-dark font-mono text-xs uppercase tracking-[0.15em] px-3 py-1 rounded font-semibold">
                                        Most Popular
                                    </div>
                                )}
                                <div className="font-serif text-xl md:text-2xl mb-2 tracking-[-0.02em]">
                                    {tier.name}
                                </div>
                                <div className="flex items-baseline gap-1 mb-3">
                                    <span className="font-serif text-4xl md:text-5xl tracking-[-0.02em]">
                                        {tier.price}
                                    </span>
                                    <span className={tier.popular ? 'text-verbena-cream/60 text-sm' : 'text-verbena-muted text-sm'}>
                                        /month
                                    </span>
                                </div>
                                <p className={`text-xs md:text-sm mb-6 ${tier.popular ? 'text-verbena-cream/70' : 'text-verbena-muted'} leading-[1.7]`}>
                                    {tier.tagline}
                                </p>
                                <ul className="space-y-3 mb-8 flex-grow">
                                    {tier.features.map((f, j) => (
                                        <li key={j} className="text-xs md:text-sm flex items-start gap-2">
                                            <span className="text-verbena-gold">✓</span>
                                            <span>{f}</span>
                                        </li>
                                    ))}
                                </ul>
                                <Link
                                    href="/register"
                                    className={`btn-premium text-center px-6 py-3 rounded-md transition-all duration-300 text-sm font-medium ${
                                        tier.popular
                                            ? 'bg-verbena-gold text-verbena-dark hover:bg-verbena-gold-dark hover:shadow-xl hover:shadow-verbena-gold/20'
                                            : 'bg-verbena-text text-verbena-cream hover:bg-verbena-dark'
                                    }`}
                                >
                                    Get Started
                                </Link>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* FOUNDING CLIENT PROGRAM */}
            <section className="bg-verbena-surface">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
                    <div className="max-w-4xl mx-auto">
                        <div className="text-center mb-12 md:mb-16">
                            <div className="font-mono text-xs uppercase tracking-[0.25em] text-verbena-gold mb-4">
                                Founding Client Program
                            </div>
                            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-verbena-text mb-4 md:mb-6 leading-tight tracking-[-0.02em]">
                                We're looking for our first 10 clients.
                            </h2>
                            <p className="text-base md:text-lg text-verbena-muted max-w-2xl mx-auto leading-[1.7]">
                                Verbena is launching. We're offering founders an exclusive program to grow with us.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
                            <div className="bg-verbena-cream border border-verbena-border rounded-lg p-6 md:p-8">
                                <div className="font-mono text-xs uppercase tracking-[0.25em] text-verbena-gold mb-5">
                                    What You Get
                                </div>
                                <ul className="space-y-3">
                                    {[
                                        '50% off for the first 3 months',
                                        'Direct access to the founder',
                                        'Shape our product roadmap',
                                        'Lifetime 20% discount after founding period',
                                        'Priority support',
                                    ].map((item, i) => (
                                        <li key={i} className="flex items-start gap-3 text-sm md:text-base text-verbena-text">
                                            <span className="text-verbena-gold flex-shrink-0 mt-0.5">✓</span>
                                            <span className="leading-[1.7]">{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="bg-dark-premium grain-overlay text-verbena-cream rounded-lg p-6 md:p-8">
                                <div className="font-mono text-xs uppercase tracking-[0.25em] text-verbena-gold mb-5">
                                    What We Ask
                                </div>
                                <ul className="space-y-3">
                                    {[
                                        'Honest feedback on content quality',
                                        'A testimonial once you see results',
                                        'Patience as we build',
                                        'Open communication',
                                    ].map((item, i) => (
                                        <li key={i} className="flex items-start gap-3 text-sm md:text-base text-verbena-cream/90">
                                            <span className="text-verbena-gold flex-shrink-0 mt-0.5">→</span>
                                            <span className="leading-[1.7]">{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                        <div className="text-center">
                            <div className="inline-block border border-verbena-gold/30 bg-verbena-cream rounded-full px-5 py-2 mb-6">
                                <span className="font-mono text-xs uppercase tracking-[0.2em] text-verbena-gold">
                                    Only 10 spots available
                                </span>
                            </div>
                            <div>
                                <Link
                                    href="/register"
                                    className="btn-premium inline-block bg-verbena-gold text-verbena-dark px-6 md:px-8 py-3.5 md:py-4 rounded-md hover:bg-verbena-gold-dark transition-all duration-300 hover:shadow-xl hover:shadow-verbena-gold/20 text-sm md:text-base font-medium"
                                >
                                    Apply for Founding Access →
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* FINAL CTA */}
            <section className="bg-dark-premium grain-overlay text-verbena-cream">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32 text-center relative z-10">
                    <div className="font-mono text-xs uppercase tracking-[0.25em] text-verbena-gold mb-6">
                        Ready to Start?
                    </div>
                    <h2 className="font-serif text-3xl sm:text-4xl md:text-6xl lg:text-7xl mb-6 md:mb-8 leading-tight tracking-[-0.025em]">
                        Let's grow together.
                    </h2>
                    <p className="text-base md:text-xl text-verbena-cream/70 mb-10 md:mb-12 max-w-2xl mx-auto leading-[1.7]">
                        Book a free 30-minute content audit. No pitch, no pressure. Just a clear plan for your content.
                    </p>
                    <div className="flex flex-col sm:flex-row justify-center gap-3 md:gap-4">
                        <Link
                            href="/register"
                            className="btn-premium bg-verbena-gold text-verbena-dark px-6 md:px-8 py-3.5 md:py-4 rounded-md hover:bg-verbena-gold-dark transition-all duration-300 hover:shadow-xl hover:shadow-verbena-gold/20 text-sm md:text-base font-medium"
                        >
                            Book Free Audit
                        </Link>
                        <Link
                            href="/contact"
                            className="border border-verbena-cream/20 text-verbena-cream px-6 md:px-8 py-3.5 md:py-4 rounded-md hover:border-verbena-cream/50 hover:bg-verbena-cream/5 transition-all duration-300 text-sm md:text-base"
                        >
                            Contact Us
                        </Link>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}