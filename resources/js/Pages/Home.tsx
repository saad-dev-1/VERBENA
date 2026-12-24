import PublicLayout from '@/Layouts/PublicLayout';
import { Link } from '@inertiajs/react';
import { useEffect, useState, type CSSProperties } from 'react';
import SEO from '@/Components/SEO';
import HeroVisual from '@/Components/HeroVisual';
import { Lock, Star } from 'lucide-react';
import { useStartLink } from '@/hooks/useStartLink';
import Cover from '@/Components/Cover';
import ExampleTag from '@/Components/ExampleTag';
import { rs, usePlanPrices } from '@/lib/money';

/** Hero entrance timing for the CSS .rise animation (app.css), which starts on first paint. */
const enter = (delayMs: number, y?: number, scale?: number) =>
    ({
        '--d': `${delayMs}ms`,
        ...(y !== undefined && { '--rise-y': `${y}px` }),
        ...(scale !== undefined && { '--rise-s': scale }),
    }) as CSSProperties;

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
        <span className="text-verbena-gold inline-block relative">
            {/* A zero-width space keeps the line's height while the word is empty. */}
            {display || '\u200B'}
            <span className="animate-pulse-bg absolute left-full top-0" aria-hidden>|</span>
        </span>
    );
}

interface Props {
    canLogin: boolean;
    canRegister: boolean;
    laravelVersion?: string;
    phpVersion?: string;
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
    const start = useStartLink();
    const prices = usePlanPrices();

    return (
        <PublicLayout>
            <SEO
                title="Content Studio — Est. 2026 for Modern Businesses"
                description="Verbena writes blogs, social media, and emails for businesses that want measurable growth. AI speed. Human craft."
                keywords="AI content studio, content marketing, blog writing, SaaS content"
            />

            {/* HERO */}
            <section data-reveal="off" className="bg-dark-premium grain-overlay text-verbena-cream relative overflow-hidden">
                {/* Soft gold light and a faint grid, fading out toward the edges */}
                <div className="absolute -top-48 left-1/2 lg:left-[70%] -translate-x-1/2 w-[900px] max-w-[160vw] h-[700px] rounded-full bg-verbena-gold/[0.11] blur-[150px] pointer-events-none" aria-hidden />
                <div className="hero-grid absolute inset-0 pointer-events-none" aria-hidden />

                <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 pt-12 pb-14 sm:pt-16 lg:pt-12 lg:pb-14 xl:pt-14 relative z-10">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 xl:gap-16 items-center">
                    {/* Text */}
                    <div className="max-w-2xl mx-auto lg:mx-0 min-w-0 lg:pt-5 flex flex-col items-center lg:items-start text-center lg:text-left">
                        <div style={enter(0, 12)} className="rise inline-flex items-center gap-2.5 border border-verbena-cream/15 bg-verbena-cream/[0.04] rounded-full pl-1.5 pr-4 py-1.5 mb-7">
                            <span className="bg-verbena-gold text-verbena-dark font-mono text-[10px] uppercase tracking-widest rounded-full px-2.5 py-0.5">
                                New
                            </span>
                            <span className="text-xs sm:text-sm text-verbena-cream/70">
                                AI drafts. Human edits. You approve.
                            </span>
                        </div>

                        <h1 style={enter(70)} className="rise font-serif text-[2.9rem] leading-[1.02] sm:text-6xl lg:text-[4.25rem] xl:text-[5.25rem] tracking-[-0.03em] mb-6 sm:mb-7">
                            Words that
                            <br />
                            <span className="inline-block min-h-[1.05em] italic">
                                <TypingHeadline />
                            </span>
                        </h1>

                        <p style={enter(140)} className="rise text-base sm:text-lg xl:text-xl text-verbena-cream/70 max-w-xl mb-8 leading-[1.6]">
                            Blogs, social posts and emails for growing businesses, written in your brand voice, edited by people, ready for your approval every month.
                        </p>

                        <div style={enter(210)} className="rise w-full sm:w-auto flex flex-col sm:flex-row justify-center lg:justify-start gap-3">
                            <Link
                                href={start.href}
                                className="btn-premium group inline-flex items-center justify-center gap-2 bg-verbena-gold text-verbena-dark px-8 py-4 rounded-md hover:bg-verbena-gold-light transition-all duration-300 shadow-lg shadow-verbena-gold/20 text-sm md:text-base font-medium"
                            >
                                {start.open ? 'Start a Free Content Audit' : start.label}
                                <span className="transition-transform duration-300 group-hover:translate-x-1" aria-hidden>→</span>
                            </Link>
                            <Link
                                href="/pricing"
                                className="inline-flex items-center justify-center border border-verbena-cream/20 text-verbena-cream px-8 py-4 rounded-md hover:border-verbena-cream/50 hover:bg-verbena-cream/5 transition-all duration-300 text-sm md:text-base"
                            >
                                See Plans & Pricing
                            </Link>
                        </div>

                        <ul style={enter(280)} className="rise mt-7 lg:mt-12 flex flex-wrap justify-center lg:justify-start gap-x-6 gap-y-2.5 text-sm text-verbena-cream/60">
                            {['Drafts in about 30 seconds', 'Nothing goes live without you', `Plans from ${rs(prices.starter)} a month`].map((item) => (
                                <li key={item} className="flex items-center gap-2">
                                    <span className="w-4 h-4 rounded-full bg-verbena-gold/15 flex items-center justify-center shrink-0" aria-hidden>
                                        <svg viewBox="0 0 12 12" className="w-2.5 h-2.5 text-verbena-gold" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2.5 6.5l2.2 2L9.5 3.5" /></svg>
                                    </span>
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Visual */}
                    <div style={enter(120, 30, 0.97)} className="rise min-w-0 flex justify-center lg:justify-end lg:-translate-y-10">
                        <HeroVisual />
                    </div>
                    </div>

                    {/* How it works */}
                    <ol style={enter(360)} className="rise mt-10 sm:mt-12 lg:mt-12 grid grid-cols-2 lg:grid-cols-4 gap-px bg-verbena-cream/10 border border-verbena-cream/10 rounded-xl overflow-hidden text-center">
                        {[
                            { title: 'Your brief', body: 'Topic, audience, goal.' },
                            { title: 'AI drafts it', body: 'In your brand voice.' },
                            { title: 'An editor refines', body: 'Facts, flow, polish.' },
                            { title: 'You approve', body: 'Or ask for changes.' },
                        ].map((step, i) => (
                            <li
                                key={step.title}
                                className="px-3 py-5 sm:p-6 bg-[#1C1B19]"
                            >
                                <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-verbena-gold mb-2">
                                    Step 0{i + 1}
                                </div>
                                <div className="font-serif text-lg sm:text-xl text-verbena-cream mb-1">{step.title}</div>
                                <div className="text-xs sm:text-sm text-verbena-cream/50">{step.body}</div>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            {/* PRODUCT PREVIEW */}
            <section className="bg-verbena-bg relative">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 md:pt-20 lg:pt-24">
                    <div className="text-center mb-8 sm:mb-10 md:mb-12 lg:mb-14">
                        <div className="flex items-center justify-center gap-2 sm:gap-3 mb-3 sm:mb-4">
                            <span className="w-6 sm:w-8 h-px bg-verbena-gold/40" />
                            <span className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.25em] text-verbena-gold">
                                Inside Verbena
                            </span>
                            <span className="w-6 sm:w-8 h-px bg-verbena-gold/40" />
                        </div>
                        <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-verbena-text mb-3 sm:mb-4 tracking-[-0.02em] px-2">
                            Everything you need to ship content.
                        </h2>
                        <p className="text-sm sm:text-base md:text-base lg:text-lg text-verbena-muted max-w-2xl mx-auto leading-[1.6] sm:leading-[1.7] px-2">
                            Track content, approve drafts, download reports — all in one place.
                        </p>
                    </div>

                    <div className="relative">
                        <div className="absolute inset-x-4 sm:inset-x-8 -top-4 h-32 bg-verbena-gold/5 blur-3xl pointer-events-none" />

                        <div className="relative rounded-lg overflow-hidden border border-verbena-border shadow-2xl shadow-verbena-shadow-lg bg-verbena-surface">
                            <div className="bg-verbena-cream border-b border-verbena-border px-3 sm:px-4 py-2 sm:py-3 flex items-center gap-2 sm:gap-3">
                                <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                                    <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#FF5F57]" />
                                    <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#FEBC2E]" />
                                    <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#28C840]" />
                                </div>
                                <div className="flex-1 flex justify-center min-w-0">
                                    <div className="bg-verbena-bg border border-verbena-border rounded-md px-2 sm:px-4 py-1 text-[10px] sm:text-xs text-verbena-muted font-mono flex items-center gap-1.5 sm:gap-2 max-w-full truncate">
                                        <Lock size={12} className="text-verbena-gold shrink-0" />
                                        <span className="truncate">verbena-three.vercel.app/dashboard</span>
                                    </div>
                                </div>
                            </div>

                            <picture>
                            <source srcSet="/images/product/dashboard.webp" type="image/webp" />
                            <img
                                src="/images/product/dashboard.jpg"
                                alt="The Verbena client dashboard: delivered and pending content, recent pieces, the current plan and this month's usage"
                                width={1600}
                                height={1000}
                                decoding="async"
                                className="block w-full h-auto"
                            />
                            </picture>
                        </div>
                    </div>
                </div>

                <div className="h-12 sm:h-16 md:h-20 lg:h-24"></div>
            </section>

            {/* FACTS BAR */}
            <section className="bg-verbena-cream border-y border-verbena-border">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 md:py-16 lg:py-20">
                    <div className="flex items-center justify-center gap-3 sm:gap-4 mb-6 sm:mb-8 md:mb-10 lg:mb-12">
                        <span className="w-8 sm:w-12 h-px bg-verbena-gold/40" />
                        <span className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.25em] text-verbena-muted text-center">
                            The Verbena Standard
                        </span>
                        <span className="w-8 sm:w-12 h-px bg-verbena-gold/40" />
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-5 sm:gap-6 md:gap-8">
                        {[
                            { value: '7 days', label: 'First Delivery' },
                            { value: rs(prices.starter), label: 'Starting Plan' },
                            { value: '3', label: 'Content Formats' },
                            { value: '0', label: 'Long Contracts' },
                        ].map((item, i) => (
                            <div key={i} className="text-center group">
                                <div className="font-serif text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-verbena-text mb-1 sm:mb-2 group-hover:text-verbena-gold transition-colors duration-300">
                                    {item.value}
                                </div>
                                <div className="font-mono text-[9px] sm:text-[10px] md:text-xs uppercase tracking-[0.15em] sm:tracking-[0.2em] text-verbena-muted">
                                    {item.label}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* PROBLEM */}
            <section className="bg-verbena-surface">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 md:py-20 lg:py-24">
                    <div className="max-w-3xl mb-8 sm:mb-12 md:mb-14 lg:mb-16">
                        <div className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.25em] text-verbena-gold mb-3 sm:mb-4">
                            The Problem
                        </div>
                        <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl text-verbena-text mb-3 sm:mb-4 md:mb-6 leading-[1.15] tracking-[-0.02em]">
                            Most content fills space. Not converts.
                        </h2>
                        <p className="text-sm sm:text-base md:text-base lg:text-lg text-verbena-muted leading-[1.6] sm:leading-[1.7]">
                            Businesses waste thousands on content that doesn't move the needle. Here's why.
                        </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 md:gap-6 lg:gap-8">
                        {[
                            { title: 'Slow Output', body: 'Waiting weeks for a single blog post. By the time it publishes, the trend is gone.' },
                            { title: 'High Cost', body: 'Agencies charge thousands of rupees per piece. Freelancers disappear mid-project. Quality is a coin flip.' },
                            { title: 'Low ROI', body: 'Content gets published and forgotten. No ranking, no traffic, no leads. Just noise.' },
                        ].map((item, i) => (
                            <div
                                key={i}
                                className="card-premium border border-verbena-border rounded-lg p-5 sm:p-6 md:p-6 lg:p-8 hover:border-verbena-gold/40 hover:shadow-lg hover:shadow-verbena-shadow-lg"
                            >
                                <div className="font-mono text-xs text-verbena-gold mb-3 sm:mb-4 tracking-widest">
                                    0{i + 1}
                                </div>
                                <h3 className="font-sans font-semibold text-base sm:text-lg md:text-lg lg:text-xl text-verbena-text mb-2 sm:mb-3">
                                    {item.title}
                                </h3>
                                <p className="text-sm md:text-sm lg:text-base text-verbena-muted leading-[1.6] sm:leading-[1.7]">{item.body}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* SOLUTION */}
            <section className="bg-verbena-cream">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 md:py-20 lg:py-24">
                    <div className="max-w-3xl mb-8 sm:mb-12 md:mb-14 lg:mb-16">
                        <div className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.25em] text-verbena-gold mb-3 sm:mb-4">
                            Our Solution
                        </div>
                        <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl text-verbena-text mb-3 sm:mb-4 md:mb-6 leading-[1.15] tracking-[-0.02em]">
                            AI speed. Human craft.
                        </h2>
                        <p className="text-sm sm:text-base md:text-base lg:text-lg text-verbena-muted leading-[1.6] sm:leading-[1.7]">
                            We combine the best of both — AI agents do the heavy lifting, humans ensure quality.
                        </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 md:gap-8 lg:gap-12">
                        {[
                            { step: 'Research', body: 'We study your industry, audience, and competitors. Every word is grounded in data.' },
                            { step: 'Create', body: 'AI agents draft. Human editors refine. Your brand voice, at scale.' },
                            { step: 'Deliver', body: 'Publish-ready content, delivered on schedule. Every single month.' },
                        ].map((item, i) => (
                            <div key={i}>
                                <div className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.25em] text-verbena-gold mb-3 sm:mb-4">
                                    Step {i + 1}
                                </div>
                                <h3 className="font-serif text-xl sm:text-2xl md:text-2xl lg:text-3xl text-verbena-text mb-3 sm:mb-4 tracking-[-0.02em]">
                                    {item.step}
                                </h3>
                                <div className="w-10 sm:w-12 h-px bg-verbena-gold mb-3 sm:mb-4" />
                                <p className="text-sm md:text-sm lg:text-base text-verbena-muted leading-[1.6] sm:leading-[1.7]">{item.body}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* SERVICES */}
            <section className="bg-verbena-surface">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 md:py-20 lg:py-24">
                    <div className="max-w-3xl mb-8 sm:mb-12 md:mb-14 lg:mb-16">
                        <div className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.25em] text-verbena-gold mb-3 sm:mb-4">
                            Services
                        </div>
                        <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl text-verbena-text mb-3 sm:mb-4 md:mb-6 leading-[1.15] tracking-[-0.02em]">
                            Everything you need. Nothing you don't.
                        </h2>
                        <p className="text-sm sm:text-base md:text-base lg:text-lg text-verbena-muted leading-[1.6] sm:leading-[1.7]">
                            Three services. One studio. Zero hassle.
                        </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 md:gap-6 lg:gap-8">
                        {[
                            {
                                title: 'Blog Posts',
                                price: '2–8 posts / month',
                                body: 'SEO-optimized articles that rank on Google and convert readers into customers.',
                                features: ['1,000-2,000 words', 'Keyword research', 'SEO optimization', 'Publish-ready'],
                            },
                            {
                                title: 'Social Media',
                                price: '10–40 posts / month',
                                body: 'Consistent, on-brand posts for LinkedIn, Instagram, and X. Built from your blog content.',
                                features: ['LinkedIn, Instagram, X', 'Platform-native formats', 'Monthly content calendar', 'Brand voice matched'],
                            },
                            {
                                title: 'Email Newsletters',
                                price: '2–4 emails / month',
                                body: 'Engaging emails that nurture your audience and drive repeat business.',
                                features: ['Newsletters & launches', 'Subject lines included', 'Welcome & nurture flows', 'Brand voice matched'],
                            },
                        ].map((item, i) => (
                            <div
                                key={i}
                                className="card-premium border border-verbena-border rounded-lg p-5 sm:p-6 md:p-6 lg:p-8 hover:border-verbena-gold/40 hover:shadow-lg hover:shadow-verbena-shadow-lg flex flex-col"
                            >
                                <div className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.15em] sm:tracking-[0.2em] text-verbena-gold mb-3 sm:mb-4">
                                    {item.price}
                                </div>
                                <h3 className="font-serif text-xl sm:text-2xl md:text-2xl lg:text-3xl text-verbena-text mb-3 sm:mb-4 tracking-[-0.02em]">
                                    {item.title}
                                </h3>
                                <p className="text-sm md:text-sm lg:text-base text-verbena-muted mb-5 sm:mb-6 flex-grow leading-[1.6] sm:leading-[1.7]">
                                    {item.body}
                                </p>
                                <ul className="space-y-2 mb-5 sm:mb-6">
                                    {item.features.map((f, j) => (
                                        <li key={j} className="text-xs md:text-sm text-verbena-text flex items-center gap-2">
                                            <span className="text-verbena-gold shrink-0">✓</span>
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
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 md:py-20 lg:py-24 relative z-10">
                    <div className="max-w-3xl mb-8 sm:mb-12 md:mb-14 lg:mb-16">
                        <div className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.25em] text-verbena-gold mb-3 sm:mb-4">
                            Our Process
                        </div>
                        <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl mb-3 sm:mb-4 md:mb-6 leading-[1.15] tracking-[-0.02em]">
                            Live in 7 days.
                        </h2>
                        <p className="text-sm sm:text-base md:text-base lg:text-lg text-verbena-cream/70 leading-[1.6] sm:leading-[1.7]">
                            From first call to first deliverable — under a week.
                        </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5 sm:gap-6 md:gap-6 lg:gap-8">
                        {[
                            { day: 'Day 0', title: 'Discovery Call', body: '15-minute call. We learn your business, audience, and goals.' },
                            { day: 'Day 1-2', title: 'Strategy', body: 'Keyword research, content plan, and brand voice setup.' },
                            { day: 'Day 3-5', title: 'Creation', body: 'AI agents draft. Human editors refine. Every word matters.' },
                            { day: 'Day 6-7', title: 'Delivery', body: 'Publish-ready content in your inbox. Review and go live.' },
                        ].map((item, i) => (
                            <div key={i} className="border-t border-verbena-cream/20 pt-5 sm:pt-6">
                                <div className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.15em] sm:tracking-[0.2em] text-verbena-gold mb-2 sm:mb-3">
                                    {item.day}
                                </div>
                                <h3 className="font-serif text-lg sm:text-xl md:text-xl lg:text-2xl mb-2 sm:mb-3 tracking-[-0.02em]">
                                    {item.title}
                                </h3>
                                <p className="text-xs md:text-sm text-verbena-cream/60 leading-[1.6] sm:leading-[1.7]">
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
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 md:py-20 lg:py-24">
                        <div className="max-w-3xl mb-8 sm:mb-12 md:mb-14 lg:mb-16">
                            <div className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.25em] text-verbena-gold mb-3 sm:mb-4">
                                What Clients Say
                            </div>
                            <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl text-verbena-text mb-3 sm:mb-4 md:mb-6 leading-[1.15] tracking-[-0.02em]">
                                Trusted by growing businesses.
                            </h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                            {testimonials.map((t) => (
                                <div key={t.id} className="bg-verbena-surface border border-verbena-border rounded-lg p-5 sm:p-6 md:p-6 lg:p-7 flex flex-col">
                                    {t.rating && (
                                        <div className="flex gap-0.5 mb-3 sm:mb-4">
                                            {[1, 2, 3, 4, 5].map((n) => (
                                                <Star
                                                    key={n}
                                                    size={14}
                                                    className={n <= t.rating! ? 'fill-verbena-gold text-verbena-gold' : 'text-verbena-border'}
                                                />
                                            ))}
                                        </div>
                                    )}
                                    <p className="text-sm sm:text-base text-verbena-text mb-4 sm:mb-6 leading-[1.6] sm:leading-[1.7] flex-1">
                                        "{t.content}"
                                    </p>
                                    <div className="pt-3 sm:pt-4 border-t border-verbena-border">
                                        <div className="font-medium text-verbena-text text-sm">{t.author_name}</div>
                                        <div className="text-xs text-verbena-muted break-words">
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
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 md:py-20 lg:py-24">
                        <div className="max-w-3xl mb-8 sm:mb-12 md:mb-14 lg:mb-16">
                            <div className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.25em] text-verbena-gold mb-3 sm:mb-4">
                                Case Studies
                            </div>
                            <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl text-verbena-text mb-3 sm:mb-4 md:mb-6 leading-[1.15] tracking-[-0.02em]">
                                Real outcomes, real growth.
                            </h2>
                            <p className="text-sm sm:text-base md:text-base lg:text-lg text-verbena-muted leading-[1.6] sm:leading-[1.7]">
                                Explore how businesses like yours are scaling with Verbena.
                            </p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
                            {featuredCaseStudies.map((cs) => (
                                <Link
                                    key={cs.id}
                                    href={`/case-studies/${cs.slug}`}
                                    className="group bg-verbena-cream border border-verbena-border rounded-lg overflow-hidden hover:border-verbena-gold/60 hover:shadow-lg hover:shadow-verbena-shadow-lg transition-all duration-300 flex flex-col"
                                >
                                    <Cover kind="case-study" slug={cs.slug} className="aspect-[16/10] border-b border-verbena-border" />
                                    <div className="p-5 sm:p-6 lg:p-7 flex flex-col flex-grow">
                                    {cs.industry && (
                                        <div className="font-mono text-[10px] sm:text-xs uppercase tracking-widest text-verbena-gold mb-2 sm:mb-3">
                                            {cs.industry}
                                            <ExampleTag />
                                        </div>
                                    )}
                                    <h3 className="font-serif text-lg sm:text-xl md:text-xl lg:text-2xl text-verbena-text mb-2 sm:mb-3 group-hover:text-verbena-gold-dark transition leading-tight tracking-[-0.02em]">
                                        {cs.title}
                                    </h3>
                                    {cs.excerpt && (
                                        <p className="text-xs sm:text-sm text-verbena-muted mb-4 sm:mb-5 leading-[1.6] sm:leading-[1.7] flex-1">{cs.excerpt}</p>
                                    )}
                                    {cs.results && cs.results.length > 0 && (
                                        <div className="flex flex-wrap gap-3 sm:gap-4 mb-3 sm:mb-4">
                                            {cs.results.slice(0, 2).map((r, i) => (
                                                <div key={i}>
                                                    <div className="font-serif text-xl sm:text-2xl text-verbena-gold">{r.value}</div>
                                                    <div className="text-[10px] sm:text-xs text-verbena-muted">{r.label}</div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                    <div className="text-xs text-verbena-gold group-hover:translate-x-1 transition-transform">
                                        Read more →
                                    </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                        <div className="mt-8 sm:mt-10 text-center">
                            <Link href="/case-studies" className="inline-flex items-center gap-2 text-sm text-verbena-gold hover:text-verbena-gold-dark transition font-medium">
                                View all case studies →
                            </Link>
                        </div>
                    </div>
                </section>
            )}

            {/* PRICING */}
            <section className="bg-verbena-cream">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 md:py-20 lg:py-24">
                    <div className="max-w-3xl mb-8 sm:mb-12 md:mb-14 lg:mb-16">
                        <div className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.25em] text-verbena-gold mb-3 sm:mb-4">
                            Pricing
                        </div>
                        <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl text-verbena-text mb-3 sm:mb-4 md:mb-6 leading-[1.15] tracking-[-0.02em]">
                            Simple. Transparent. Fair.
                        </h2>
                        <p className="text-sm sm:text-base md:text-base lg:text-lg text-verbena-muted leading-[1.6] sm:leading-[1.7]">
                            30-day free trial. No hidden fees. No long-term contracts. Cancel anytime.
                        </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 md:gap-6 lg:gap-8">
                        {[
                            {
                                name: 'Starter',
                                price: rs(prices.starter),
                                tagline: 'For small businesses testing content.',
                                features: ['2 blog posts/month', '10 social posts/month', 'Basic keyword research', 'Email support'],
                                popular: false,
                            },
                            {
                                name: 'Growth',
                                price: rs(prices.growth),
                                tagline: 'For growing businesses ready to scale.',
                                features: ['4 blog posts/month', '20 social posts/month', '2 emails/month', 'SEO optimization', 'Monthly reports', 'Priority support'],
                                popular: true,
                            },
                            {
                                name: 'Premium',
                                price: rs(prices.premium),
                                tagline: 'For businesses that want full content coverage.',
                                features: ['8 blog posts/month', '40 social posts/month', '4 emails/month', 'Full SEO + strategy', 'Bi-weekly reports', 'Dedicated Slack channel'],
                                popular: false,
                            },
                        ].map((tier, i) => (
                            <div
                                key={i}
                                className={`rounded-lg p-5 sm:p-6 md:p-6 lg:p-8 flex flex-col transition-all duration-500 ${
                                    tier.popular
                                        ? 'bg-dark-premium grain-overlay text-verbena-cream border-2 border-verbena-gold relative md:scale-[1.02] md:z-10 shadow-2xl shadow-verbena-gold/10'
                                        : 'bg-verbena-surface border border-verbena-border hover:border-verbena-gold/40 hover:-translate-y-1 hover:shadow-lg hover:shadow-verbena-shadow-lg'
                                }`}
                            >
                                {tier.popular && (
                                    <div className="absolute -top-3 left-5 sm:left-6 md:left-6 lg:left-8 bg-verbena-gold text-verbena-dark font-mono text-[10px] sm:text-xs uppercase tracking-[0.15em] px-3 py-1 rounded font-semibold">
                                        Most Popular
                                    </div>
                                )}
                                <div className="font-serif text-lg sm:text-xl md:text-xl lg:text-2xl mb-2 tracking-[-0.02em]">
                                    {tier.name}
                                </div>
                                <div className="flex items-baseline gap-1 mb-2 sm:mb-3">
                                    <span className="font-serif text-3xl sm:text-4xl md:text-4xl lg:text-5xl tracking-[-0.02em]">
                                        {tier.price}
                                    </span>
                                    <span className={tier.popular ? 'text-verbena-cream/60 text-xs sm:text-sm' : 'text-verbena-muted text-xs sm:text-sm'}>
                                        /month
                                    </span>
                                </div>
                                <p className={`text-xs sm:text-sm mb-5 sm:mb-6 ${tier.popular ? 'text-verbena-cream/70' : 'text-verbena-muted'} leading-[1.6] sm:leading-[1.7]`}>
                                    {tier.tagline}
                                </p>
                                <ul className="space-y-2.5 sm:space-y-3 mb-6 sm:mb-8 flex-grow">
                                    {tier.features.map((f, j) => (
                                        <li key={j} className="text-xs sm:text-sm flex items-start gap-2">
                                            <span className="text-verbena-gold shrink-0">✓</span>
                                            <span>{f}</span>
                                        </li>
                                    ))}
                                </ul>
                                <Link
                                    href={start.href}
                                    className={`btn-premium text-center px-5 sm:px-6 py-3 rounded-md transition-all duration-300 text-xs sm:text-sm font-medium ${
                                        tier.popular
                                            ? 'bg-verbena-gold text-verbena-dark hover:bg-verbena-gold-dark hover:shadow-xl hover:shadow-verbena-gold/20'
                                            : 'bg-verbena-text text-verbena-cream hover:bg-verbena-dark'
                                    }`}
                                >
                                    {start.open ? 'Start Free Trial' : start.label}
                                </Link>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* FOUNDING CLIENT PROGRAM */}
            <section className="bg-verbena-surface">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 md:py-20 lg:py-24">
                    <div className="max-w-4xl mx-auto">
                        <div className="text-center mb-8 sm:mb-12 md:mb-14 lg:mb-16">
                            <div className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.25em] text-verbena-gold mb-3 sm:mb-4">
                                Founding Client Program
                            </div>
                            <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl text-verbena-text mb-3 sm:mb-4 md:mb-6 leading-[1.15] tracking-[-0.02em]">
                                We're building with our first 10 clients.
                            </h2>
                            <p className="text-sm sm:text-base md:text-base lg:text-lg text-verbena-muted max-w-2xl mx-auto leading-[1.6] sm:leading-[1.7]">
                                Verbena is launching. We're offering founders an exclusive program to grow with us.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mb-8 sm:mb-12">
                            <div className="bg-verbena-cream border border-verbena-border rounded-lg p-5 sm:p-6 md:p-6 lg:p-8">
                                <div className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.25em] text-verbena-gold mb-4 sm:mb-5">
                                    What You Get
                                </div>
                                <ul className="space-y-2.5 sm:space-y-3">
                                    {[
                                        '50% off for the first 3 months',
                                        'Direct access to the founder',
                                        'Shape our product roadmap',
                                        'Lifetime 20% discount after founding period',
                                        'Priority support',
                                    ].map((item, i) => (
                                        <li key={i} className="flex items-start gap-2.5 sm:gap-3 text-sm md:text-base text-verbena-text">
                                            <span className="text-verbena-gold shrink-0 mt-0.5">✓</span>
                                            <span className="leading-[1.6] sm:leading-[1.7]">{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="bg-dark-premium grain-overlay text-verbena-cream rounded-lg p-5 sm:p-6 md:p-6 lg:p-8">
                                <div className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.25em] text-verbena-gold mb-4 sm:mb-5">
                                    What We Ask
                                </div>
                                <ul className="space-y-2.5 sm:space-y-3">
                                    {[
                                        'Honest feedback on content quality',
                                        'A testimonial once you see results',
                                        'Patience as we build',
                                        'Open communication',
                                    ].map((item, i) => (
                                        <li key={i} className="flex items-start gap-2.5 sm:gap-3 text-sm md:text-base text-verbena-cream/90">
                                            <span className="text-verbena-gold shrink-0 mt-0.5">→</span>
                                            <span className="leading-[1.6] sm:leading-[1.7]">{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                        <div className="text-center">
                            <div className="inline-block border border-verbena-gold/30 bg-verbena-cream rounded-full px-4 sm:px-5 py-2 mb-5 sm:mb-6">
                                <span className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.15em] sm:tracking-[0.2em] text-verbena-gold">
                                    Only 10 spots available
                                </span>
                            </div>
                            <div>
                                <Link
                                    href={start.href}
                                    className="btn-premium inline-block bg-verbena-gold text-verbena-dark px-5 sm:px-6 lg:px-8 py-3 sm:py-3.5 lg:py-4 rounded-md hover:bg-verbena-gold-dark transition-all duration-300 hover:shadow-xl hover:shadow-verbena-gold/20 text-sm md:text-base font-medium"
                                >
                                    {start.open ? 'Apply for Founding Access →' : `${start.label} →`}
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* FINAL CTA */}
            <section className="bg-dark-premium grain-overlay text-verbena-cream">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 md:py-24 lg:py-32 text-center relative z-10">
                    <div className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.25em] text-verbena-gold mb-4 sm:mb-6">
                        Ready to Start?
                    </div>
                    <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl mb-5 sm:mb-6 md:mb-8 leading-[1.1] sm:leading-tight tracking-[-0.025em]">
                        Let's grow together.
                    </h2>
                    <p className="text-sm sm:text-base md:text-lg lg:text-xl text-verbena-cream/70 mb-8 sm:mb-10 md:mb-12 max-w-2xl mx-auto leading-[1.6] sm:leading-[1.7]">
                        Book a free 30-minute content audit. No pitch, no pressure. Just a clear plan for your content.
                    </p>
                    <div className="flex flex-col sm:flex-row justify-center gap-3 md:gap-4">
                        <Link
                            href={start.href}
                            className="btn-premium bg-verbena-gold text-verbena-dark px-5 sm:px-6 lg:px-8 py-3 sm:py-3.5 lg:py-4 rounded-md hover:bg-verbena-gold-dark transition-all duration-300 hover:shadow-xl hover:shadow-verbena-gold/20 text-sm md:text-base font-medium"
                        >
                            {start.open ? 'Book Free Audit' : start.label}
                        </Link>
                        <Link
                            href="/contact"
                            className="border border-verbena-cream/20 text-verbena-cream px-5 sm:px-6 lg:px-8 py-3 sm:py-3.5 lg:py-4 rounded-md hover:border-verbena-cream/50 hover:bg-verbena-cream/5 transition-all duration-300 text-sm md:text-base"
                        >
                            Contact Us
                        </Link>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}