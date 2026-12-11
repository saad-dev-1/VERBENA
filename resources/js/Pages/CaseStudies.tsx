import PublicLayout from '@/Layouts/PublicLayout';
import { Head, Link } from '@inertiajs/react';
import ExampleTag from '@/Components/ExampleTag';
import { ArrowRight } from 'lucide-react';
import SEO from '@/Components/SEO';
import PageHero, { Accent } from '@/Components/PageHero';
import Cover from '@/Components/Cover';

interface CaseStudy {
    id: number;
    title: string;
    slug: string;
    industry: string | null;
    excerpt: string | null;
    results: { label: string; value: string }[] | null;
    client: { company_name: string } | null;
}

interface Props {
    caseStudies: CaseStudy[];
}

export default function CaseStudies({ caseStudies }: Props) {
    return (
        <PublicLayout>
            <Head title="Case Studies — Verbena" />
            <SEO
                title="Case Studies — Verbena"
                description="Real results from real clients. Explore how businesses grew with Verbena's AI-native content studio."
            />

            <PageHero
                eyebrow="Case Studies"
                title={<>Real work. <Accent>Real outcomes.</Accent></>}
                subtitle="How businesses grew with Verbena: the strategy, the process and the numbers."
            />

            <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 md:py-20">

                {caseStudies.length === 0 ? (
                    <div className="p-16 text-center border border-verbena-border rounded-lg">
                        <div className="font-serif text-2xl text-verbena-text mb-2">Coming soon.</div>
                        <p className="text-verbena-muted">Case studies are being written. Check back shortly.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {caseStudies.map((cs) => (
                            <Link
                                key={cs.id}
                                href={`/case-studies/${cs.slug}`}
                                className="group bg-verbena-surface border border-verbena-border rounded-lg overflow-hidden hover:border-verbena-gold/60 hover:shadow-lg hover:shadow-verbena-shadow-lg transition-all duration-300 flex flex-col"
                            >
                                <Cover kind="case-study" slug={cs.slug} label={cs.client?.company_name} className="aspect-[16/10] border-b border-verbena-border" />
                                <div className="p-6 md:p-8 flex flex-col flex-grow">
                                {cs.industry && (
                                    <div className="font-mono text-xs uppercase tracking-widest text-verbena-gold mb-3">
                                        {cs.industry}
                                        <ExampleTag />
                                    </div>
                                )}
                                <h2 className="font-serif text-2xl md:text-3xl text-verbena-text mb-3 leading-tight group-hover:text-verbena-gold-dark transition">
                                    {cs.title}
                                </h2>
                                {cs.excerpt && (
                                    <p className="text-verbena-muted mb-6 leading-relaxed">{cs.excerpt}</p>
                                )}

                                {cs.results && cs.results.length > 0 && (
                                    <div className="grid grid-cols-2 gap-4 mb-6 mt-auto">
                                        {cs.results.slice(0, 4).map((r, i) => (
                                            <div key={i}>
                                                <div className="font-serif text-2xl text-verbena-gold">{r.value}</div>
                                                <div className="text-xs text-verbena-muted">{r.label}</div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <div className="inline-flex items-center gap-2 text-sm text-verbena-gold group-hover:gap-3 transition-all">
                                    Read case study <ArrowRight size={14} />
                                </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </section>
        </PublicLayout>
    );
}