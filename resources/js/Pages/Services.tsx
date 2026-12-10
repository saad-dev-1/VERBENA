import PublicLayout from '@/Layouts/PublicLayout';
import { Link } from '@inertiajs/react';
import SEO from '@/Components/SEO';
import PageHero, { Accent, DraftStack } from '@/Components/PageHero';
import { useStartLink } from '@/hooks/useStartLink';

export default function Services() {
    const start = useStartLink();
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
            pricing: '2–8 posts a month, by plan',
        },
        {
            number: '02',
            title: 'Social Media',
            tagline: 'Consistent, on-brand posts for every platform.',
            description: 'We turn each blog post into a run of social posts. LinkedIn, Instagram, X — every platform gets content shaped for its audience and format.',
            features: [
                '10–40 posts per month',
                'Platform-native formats',
                'Monthly content calendar',
                'Hooks and hashtags included',
                'Brand voice matching',
                'Approve or request changes in one click',
            ],
            pricing: '10–40 posts a month, by plan',
        },
        {
            number: '03',
            title: 'Email Newsletters',
            tagline: 'Emails that nurture and convert.',
            description: 'Newsletters, launch announcements and nurture emails that keep your audience warm and bring customers back.',
            features: [
                '2–4 emails per month',
                'Subject line and preview text',
                'Welcome and nurture sequences',
                'Launch and promo emails',
                'Brand voice matching',
                'Ready to paste into your email tool',
            ],
            pricing: 'Growth and Premium plans',
        },
    ];

    return (
        <PublicLayout>
            <SEO
                title="Services — Blogs, Social Media & Email Content"
                description="Three services. One studio. Blogs that rank, social posts that engage, and emails that convert."
                keywords="content services, blog writing, social media content, email marketing"
            />

            <PageHero
                eyebrow="Services"
                title={<>Three services.<br /><Accent>One studio.</Accent></>}
                subtitle="Blogs that rank, social posts that get read, and emails that bring people back — all from one brief, in your brand voice."
                aside={
                    <DraftStack
                        items={[
                            { label: 'Email', title: 'Your monthly roast is on its way', status: 'Draft' },
                            { label: 'Social post', title: 'Three pour-over mistakes to avoid', status: 'In review' },
                            { label: 'Blog post', title: 'How to pick beans for your grinder', status: 'Approved' },
                        ]}
                    />
                }
            />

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
                        href={start.href}
                        className="inline-block bg-verbena-gold text-verbena-dark px-6 md:px-8 py-3 md:py-4 rounded hover:bg-verbena-gold-dark transition text-sm md:text-base"
                    >
                        {start.open ? 'Book Free Audit' : start.label}
                    </Link>
                </div>
            </section>
        </PublicLayout>
    );
}