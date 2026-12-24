import PublicLayout from '@/Layouts/PublicLayout';
import { Link } from '@inertiajs/react';
import SEO from '@/Components/SEO';
import PageHero, { Accent } from '@/Components/PageHero';
import { useStartLink } from '@/hooks/useStartLink';
import { CreditLine } from '@/Components/Cover';
import { allPhotos } from '@/lib/photos';

export default function About() {
    const start = useStartLink();
    return (
        <PublicLayout>
            <SEO
                title="About — Built in Pakistan. Serving the World."
                description="Verbena is an AI-native content studio combining AI speed with human craft."
            />

            <PageHero
                eyebrow="About"
                title={<>Built in Pakistan.<br /><Accent>Serving the world.</Accent></>}
                subtitle="A small content studio that pairs AI speed with a human editor's judgement, so good writing stops being slow and expensive."
                aside={
                    <figure className="ml-auto max-w-[380px] bg-verbena-cream text-verbena-text rounded-lg p-8 shadow-2xl shadow-black/40 rotate-[1.5deg]">
                        <div className="font-serif text-6xl leading-none text-verbena-gold mb-2" aria-hidden>“</div>
                        <blockquote className="font-serif text-2xl leading-snug mb-6">
                            We could publish a hundred articles a month. We publish a few, because each one has a job to do.
                        </blockquote>
                        <figcaption className="font-mono text-[10px] uppercase tracking-[0.2em] text-verbena-muted">
                            The Verbena way
                        </figcaption>
                    </figure>
                }
            />

            {/* Story */}
            <section className="bg-verbena-surface">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
                    <div className="font-mono text-xs uppercase tracking-[0.25em] text-verbena-gold mb-4 md:mb-6">
                        Our Story
                    </div>
                    <div className="space-y-5 md:space-y-6 text-base md:text-lg text-verbena-text leading-[1.7]">
                        <p>
                            Verbena started with a simple question: <em>why is content so expensive and slow?</em>
                        </p>
                        <p>
                            Agencies charge thousands of rupees for a single blog post. Freelancers vanish mid-project. And AI tools on their own produce generic drafts that sound like everyone else.
                        </p>
                        <p>
                            We asked: what if we could combine <strong>AI's speed with human craft</strong>?
                        </p>
                        <p>
                            The result: Verbena. An AI-native content studio delivering high-quality content to businesses starting at <strong>Rs 2,999/month</strong> — content that actually ranks, converts, and grows.
                        </p>
                    </div>
                </div>
            </section>

            {/* Values */}
            <section className="bg-verbena-cream">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
                    <div className="max-w-3xl mb-12 md:mb-16">
                        <div className="font-mono text-xs uppercase tracking-[0.25em] text-verbena-gold mb-3 md:mb-4">
                            Our Values
                        </div>
                        <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-verbena-text mb-4 md:mb-6 leading-tight tracking-[-0.02em]">
                            What we believe.
                        </h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
                        {[
                            { title: 'Craft over volume', body: 'A few strong pieces beat a feed full of filler. Every piece has a reader and a goal.' },
                            { title: 'Speed with quality', body: 'AI gets the first draft done in seconds. An editor makes it sound like you.' },
                            { title: 'You stay in control', body: 'Nothing goes live until you approve it. Ask for changes on any piece, any time.' },
                        ].map((item, i) => (
                            <div key={i}>
                                <div className="font-mono text-xs uppercase tracking-[0.25em] text-verbena-gold mb-3 md:mb-4">
                                    0{i + 1}
                                </div>
                                <h3 className="font-serif text-2xl md:text-3xl text-verbena-text mb-3 md:mb-4 tracking-[-0.02em]">
                                    {item.title}
                                </h3>
                                <div className="w-12 h-px bg-verbena-gold mb-3 md:mb-4" />
                                <p className="text-sm md:text-base text-verbena-muted leading-[1.7]">{item.body}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Image credits */}
            <section id="credits" className="bg-verbena-surface border-t border-verbena-border scroll-mt-24">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
                    <div className="font-mono text-xs uppercase tracking-[0.25em] text-verbena-gold mb-3">
                        Image credits
                    </div>
                    <p className="text-sm text-verbena-muted mb-6">
                        Photos on our blog and case studies come from Pexels. Thank you to the photographers.
                    </p>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2">
                        {allPhotos().map((photo) => (
                            <li key={photo.src}>
                                <CreditLine photo={photo} />
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            {/* CTA */}
            <section className="bg-dark-premium grain-overlay text-verbena-cream">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32 text-center">
                    <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl mb-6 md:mb-8 leading-tight tracking-[-0.025em]">
                        Let's work together.
                    </h2>
                    <p className="text-base md:text-xl text-verbena-cream/70 mb-8 md:mb-12 leading-[1.7]">
                        Book a free content audit. 30 minutes. No pitch.
                    </p>
                    <Link
                        href={start.href}
                        className="inline-block bg-verbena-gold text-verbena-dark px-6 md:px-8 py-3.5 md:py-4 rounded-md hover:bg-verbena-gold-dark transition-all duration-300 hover:shadow-xl hover:shadow-verbena-gold/20 text-sm md:text-base font-medium"
                    >
                        {start.open ? 'Book Free Audit' : start.label}
                    </Link>
                </div>
            </section>
        </PublicLayout>
    );
}