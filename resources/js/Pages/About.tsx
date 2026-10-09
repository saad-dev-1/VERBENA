import PublicLayout from '@/Layouts/PublicLayout';
import { Link } from '@inertiajs/react';
import SEO from '@/Components/SEO';

export default function About() {
    return (
        <PublicLayout>
            <SEO
                title="About — Built in Pakistan. Serving the World."
                description="Verbena is an AI-native content studio combining AI speed with human craft."
            />

            {/* Hero */}
            <section className="bg-dark-premium grain-overlay text-verbena-cream">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 md:py-28 lg:py-40">
                    <div className="font-mono text-xs uppercase tracking-[0.25em] text-verbena-gold mb-4 md:mb-6">
                        About
                    </div>
                    <h1 className="font-serif text-4xl sm:text-5xl md:text-7xl lg:text-8xl leading-none mb-6 md:mb-8 max-w-4xl tracking-[-0.025em]">
                        Built in Pakistan.<br />Serving the world.
                    </h1>
                </div>
            </section>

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
                            Traditional agencies charge $500+ per blog post. Freelancers vanish mid-project. And AI tools only produce raw drafts with poor quality.
                        </p>
                        <p>
                            We asked: what if we could combine <strong>AI's speed with human craft</strong>?
                        </p>
                        <p>
                            The result: Verbena. An AI-native content studio delivering high-quality content to businesses starting at <strong>$400/month</strong> — content that actually ranks, converts, and grows.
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
                            { title: 'Craft over volume', body: 'We could publish 100 articles a month. We publish 8 — because each one matters.' },
                            { title: 'Speed with quality', body: 'AI for speed. Humans for quality. The best of both.' },
                            { title: 'Results over reports', body: 'You want rankings, traffic, and leads — not just reports.' },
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
                        href="/register"
                        className="inline-block bg-verbena-gold text-verbena-dark px-6 md:px-8 py-3.5 md:py-4 rounded-md hover:bg-verbena-gold-dark transition-all duration-300 hover:shadow-xl hover:shadow-verbena-gold/20 text-sm md:text-base font-medium"
                    >
                        Book Free Audit
                    </Link>
                </div>
            </section>
        </PublicLayout>
    );
}