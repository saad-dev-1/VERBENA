import PublicLayout from '@/Layouts/PublicLayout';
import SEO from '@/Components/SEO';
import { ReactNode } from 'react';

interface Props {
    title: string;
    lastUpdated: string;
    children: ReactNode;
}

export default function LegalLayout({ title, lastUpdated, children }: Props) {
    return (
        <PublicLayout>
            <SEO title={`${title} — Verbena`} description={`${title} for Verbena — AI-native content studio.`} />

            {/* Hero */}
            <section className="bg-dark-premium grain-overlay text-verbena-cream">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
                    <div className="font-mono text-xs uppercase tracking-[0.25em] text-verbena-gold mb-4">
                        Legal
                    </div>
                    <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl leading-tight tracking-[-0.025em] mb-4">
                        {title}
                    </h1>
                    <p className="text-sm md:text-base text-verbena-cream/60">
                        Last updated: {lastUpdated}
                    </p>
                </div>
            </section>

            {/* Content */}
            <section className="bg-verbena-surface">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
                    <div className="prose-legal space-y-6 text-verbena-text leading-[1.75] text-sm md:text-base">
                        {children}
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}