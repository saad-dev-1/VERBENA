import PublicLayout from '@/Layouts/PublicLayout';
import { Link } from '@inertiajs/react';
import SEO from '@/Components/SEO';

export default function Services() {
    const services = [
        {
            number: '01',
            title: 'Blog Posts',
            tagline: 'SEO-optimized articles that rank and convert.',
            description: 'We research your industry, find high-value keywords, and write articles that Google loves. Every post is optimized for search, structured for readability, and written to convert readers into customers.',
            features: [
                '1,000-2,000 words per post',
                'Deep keyword research',
                'SEO-optimized structure',
                'Internal linking strategy',
                'Meta descriptions',
                'Publish-ready formatting',
            ],
            pricing: 'From $50 per post',
        },
        {
            number: '02',
            title: 'Social Media',
            tagline: 'Consistent, on-brand posts for every platform.',
            description: 'We turn your blog content into 10x social media posts. LinkedIn, Instagram, Twitter — every platform gets content tailored to its audience and format.',
            features: [
                '20-40 posts per month',
                'Platform-optimized formats',
                'Content calendar',
                'Scheduling included',
                'Brand voice matching',
                'Performance tracking',
            ],
            pricing: 'From $300 per month',
        },
        {
            number: '03',
            title: 'Email Newsletters',
            tagline: 'Emails that nurture and convert.',
            description: 'Weekly or monthly newsletters that keep your audience engaged. Subject line A/B testing, list segmentation, and performance tracking included.',
            features: [
                '2-4 emails per month',
                'Subject line A/B testing',
                'List segmentation',
                'Personalization tokens',
                'Performance analytics',
                'Reply management',
            ],
            pricing: 'From $200 per month',
        },
    ];

    return (
        <PublicLayout>
            <SEO
                title="Services — Blogs, Social Media & Email Content"
                description="Three services. One studio. Blogs that rank, social posts that engage, and emails that convert."
                keywords="content services, blog writing, social media content, email marketing"
            />

            {/* Hero */}
            <section className="bg-verbena-dark text-verbena-cream">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 md:py-28 lg:py-40">
                    <div className="font-mono text-xs uppercase tracking-widest text-verbena-gold mb-4 md:mb-6">
                        Services
                    </div>
                    <h1 className="font-serif text-4xl sm:text-5xl md:text-7xl lg:text-8xl leading-none mb-6 md:mb-8 max-w-4xl">
                        Three services.<br />One studio.
                    </h1>
                    <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-verbena-cream/70 max-w-2xl">
                        Everything you need to grow your content. Nothing you don't.
                    </p>
                </div>
            </section>

            {/* Services Detail */}
            {services.map((service, i) => (
                <section key={i} className={i % 2 === 0 ? 'bg-verbena-surface' : 'bg-verbena-cream'}>
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12">
                            <div className="md:col-span-5">
                                <div className="font-mono text-xs uppercase tracking-widest text-verbena-gold mb-3 md:mb-4">
                                    {service.number}
                                </div>
                                <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl text-verbena-text mb-3 md:mb-4 leading-tight">
                                    {service.title}
                                </h2>
                                <p className="text-lg md:text-xl text-verbena-muted mb-4 md:mb-6">
                                    {service.tagline}
                                </p>
                                <div className="font-mono text-xs md:text-sm text-verbena-gold">
                                    {service.pricing}
                                </div>
                            </div>
                            <div className="md:col-span-7">
                                <p className="text-base md:text-lg text-verbena-text mb-6 md:mb-8 leading-relaxed">
                                    {service.description}
                                </p>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                                    {service.features.map((f, j) => (
                                        <div key={j} className="flex items-start gap-3">
                                            <span className="text-verbena-gold mt-1 flex-shrink-0">✓</span>
                                            <span className="text-sm md:text-base text-verbena-muted">{f}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            ))}

            {/* CTA */}
            <section className="bg-verbena-dark text-verbena-cream">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32 text-center">
                    <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl mb-6 md:mb-8 leading-tight">
                        Ready to start?
                    </h2>
                    <p className="text-base md:text-xl text-verbena-cream/70 mb-8 md:mb-12 max-w-2xl mx-auto">
                        Book a free content audit. We'll show you exactly what we'd do.
                    </p>
                    <Link
                        href="/register"
                        className="inline-block bg-verbena-gold text-verbena-dark px-6 md:px-8 py-3 md:py-4 rounded hover:bg-verbena-gold-dark transition text-sm md:text-base"
                    >
                        Book Free Audit
                    </Link>
                </div>
            </section>
        </PublicLayout>
    );
}