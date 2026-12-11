import PublicLayout from '@/Layouts/PublicLayout';
import { Head, Link } from '@inertiajs/react';
import ExampleTag from '@/Components/ExampleTag';
import { ArrowLeft } from 'lucide-react';
import SEO from '@/Components/SEO';
import Cover, { PhotoCredit, ogImage } from '@/Components/Cover';

interface CaseStudy {
    id: number;
    title: string;
    slug: string;
    industry: string | null;
    excerpt: string | null;
    body: string | null;
    results: { label: string; value: string }[] | null;
    published_at: string | null;
    client: { company_name: string } | null;
}

interface Props {
    caseStudy: CaseStudy;
}

export default function CaseStudyShow({ caseStudy }: Props) {
    const formatDate = (dateStr: string | null) => {
        if (!dateStr) return '';
        return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    };

    const renderBody = (body: string | null) => {
        if (!body) return null;
        return body.split('\n\n').map((para, i) => {
            if (para.startsWith('## ')) {
                return (
                    <h2 key={i} className="font-serif text-2xl md:text-3xl text-verbena-text mt-12 mb-5">
                        {para.replace('## ', '')}
                    </h2>
                );
            }
            if (para.startsWith('### ')) {
                return (
                    <h3 key={i} className="font-serif text-xl md:text-2xl text-verbena-text mt-10 mb-4">
                        {para.replace('### ', '')}
                    </h3>
                );
            }
            if (para.trim() === '---') {
                return <hr key={i} className="my-10 border-verbena-border" />;
            }
            return (
                <p key={i} className="text-verbena-text mb-5 leading-relaxed text-base md:text-lg">
                    {para}
                </p>
            );
        });
    };

    return (
        <PublicLayout>
            <Head title={`${caseStudy.title} — Verbena`} />
            <SEO
                title={`${caseStudy.title} — Verbena Case Study`}
                description={caseStudy.excerpt ?? undefined}
                image={ogImage('case-study', caseStudy.slug)}
                type="article"
            />

            <article className="max-w-3xl mx-auto px-6 py-16 md:py-24">
                <Link
                    href="/case-studies"
                    className="inline-flex items-center gap-1.5 text-sm text-verbena-muted hover:text-verbena-gold transition mb-10"
                >
                    <ArrowLeft size={14} /> All Case Studies
                </Link>

                {caseStudy.industry && (
                    <div className="font-mono text-xs uppercase tracking-[0.25em] text-verbena-gold mb-4">
                        {caseStudy.industry}
                        <ExampleTag />
                    </div>
                )}

                <h1 className="font-serif text-4xl md:text-5xl text-verbena-text mb-6 leading-tight">
                    {caseStudy.title}
                </h1>

                {caseStudy.excerpt && (
                    <p className="text-xl text-verbena-muted leading-relaxed mb-8">
                        {caseStudy.excerpt}
                    </p>
                )}

                <Cover kind="case-study" slug={caseStudy.slug} label={caseStudy.client?.company_name} eager className="aspect-[16/9] sm:aspect-[21/9] rounded-lg" />
                <PhotoCredit kind="case-study" slug={caseStudy.slug} className="mt-3 text-right" />
                <div className="mb-8" />

                <div className="text-xs text-verbena-muted mb-10 pb-10 border-b border-verbena-border">
                    {caseStudy.client?.company_name && `${caseStudy.client.company_name} · `}
                    {formatDate(caseStudy.published_at)}
                </div>

                {caseStudy.results && caseStudy.results.length > 0 && (
                    <div className="bg-verbena-cream border border-verbena-border rounded-lg p-6 md:p-8 mb-12 grid grid-cols-2 md:grid-cols-4 gap-6">
                        {caseStudy.results.map((r, i) => (
                            <div key={i}>
                                <div className="font-serif text-3xl md:text-4xl text-verbena-gold mb-1">{r.value}</div>
                                <div className="text-xs text-verbena-muted uppercase tracking-wider">{r.label}</div>
                            </div>
                        ))}
                    </div>
                )}

                <div className="prose-verbena">
                    {renderBody(caseStudy.body)}
                </div>

                <div className="mt-16 pt-10 border-t border-verbena-border text-center">
                    <p className="text-verbena-muted mb-4">Want results like this?</p>
                    <Link
                        href="/contact"
                        className="inline-block bg-verbena-gold text-verbena-dark px-6 py-3 rounded hover:bg-verbena-gold-dark transition text-sm font-medium"
                    >
                        Talk to us
                    </Link>
                </div>
            </article>
        </PublicLayout>
    );
}