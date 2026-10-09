import { Head, Link } from '@inertiajs/react';

interface ContentPiece {
    id: number;
    title: string;
    type: string;
    body: string | null;
    word_count: number;
    published_at: string | null;
    created_at: string;
    client: { company_name: string; } | null;
}

interface Props {
    content: ContentPiece;
}

export default function PublicContent({ content }: Props) {
    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('en-US', {
            year: 'numeric', month: 'long', day: 'numeric',
        });
    };

    const readTime = Math.max(1, Math.ceil(content.word_count / 250));

    const renderBody = (body: string | null) => {
        if (!body) return <p className="text-verbena-muted italic">Content coming soon.</p>;

        const parts: { type: 'text' | 'code'; content: string }[] = [];
        const codeBlockRegex = /```([\s\S]*?)```/g;
        let lastIndex = 0;
        let match;

        while ((match = codeBlockRegex.exec(body)) !== null) {
            if (match.index > lastIndex) {
                parts.push({ type: 'text', content: body.slice(lastIndex, match.index) });
            }
            parts.push({ type: 'code', content: match[1].trim() });
            lastIndex = match.index + match[0].length;
        }
        if (lastIndex < body.length) {
            parts.push({ type: 'text', content: body.slice(lastIndex) });
        }

        return parts.map((part, partIdx) => {
            if (part.type === 'code') {
                return (
                    <pre key={partIdx} className="bg-verbena-dark text-verbena-cream p-3 md:p-4 rounded overflow-x-auto my-5 md:my-6 text-xs font-mono leading-relaxed">
                        {part.content}
                    </pre>
                );
            }

            return part.content.split('\n\n').map((para, i) => {
                const key = `${partIdx}-${i}`;
                if (para.startsWith('### ')) {
                    return <h3 key={key} className="font-serif text-lg md:text-xl text-verbena-text mt-6 md:mt-8 mb-3">{para.replace('### ', '')}</h3>;
                }
                if (para.startsWith('## ')) {
                    return <h2 key={key} className="font-serif text-2xl md:text-3xl text-verbena-text mt-8 md:mt-10 mb-3 md:mb-4 leading-tight">{para.replace('## ', '')}</h2>;
                }
                if (para.trim() === '---') {
                    return <hr key={key} className="my-8 md:my-10 border-verbena-border" />;
                }
                if (para.match(/^\d\./m) || para.match(/^[-*]\s/m)) {
                    return (
                        <ul key={key} className="space-y-2 my-4 md:my-5 list-none">
                            {para.split('\n').map((line, j) => {
                                const cleaned = line.replace(/^\d\.\s*/, '').replace(/^[-*]\s*/, '').trim();
                                if (!cleaned) return null;
                                return (
                                    <li
                                        key={j}
                                        className="text-verbena-text pl-5 relative before:content-['•'] before:absolute before:left-0 before:text-verbena-gold text-base md:text-lg"
                                        dangerouslySetInnerHTML={{ __html: cleaned.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }}
                                    />
                                );
                            })}
                        </ul>
                    );
                }
                return (
                    <p key={key} className="text-verbena-text mb-4 md:mb-5 leading-relaxed text-base md:text-lg">
                        {para.replace(/\*\*(.*?)\*\*/g, '$1')}
                    </p>
                );
            });
        });
    };

    return (
        <>
            <Head title={content.title}>
                <meta name="description" content={content.body?.substring(0, 160) || content.title} />
                <meta property="og:title" content={content.title} />
                <meta property="og:description" content={content.body?.substring(0, 160) || ''} />
                <meta property="og:type" content="article" />
                <meta name="twitter:card" content="summary_large_image" />
            </Head>

            <div className="min-h-screen bg-verbena-bg">
                {/* Top Bar */}
                <nav className="bg-verbena-dark text-verbena-cream border-b border-verbena-cream/10">
                    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-3 md:py-4 flex items-center justify-between">
                        <Link href="/" className="font-serif text-xl md:text-2xl">Verbena</Link>
                        <Link href="/register" className="bg-verbena-gold text-verbena-dark px-3 md:px-4 py-2 rounded text-xs md:text-sm hover:bg-verbena-gold-dark transition">
                            Create Your Own
                        </Link>
                    </div>
                </nav>

                {/* Article */}
                <article className="max-w-3xl mx-auto px-4 sm:px-6 py-10 md:py-16">
                    <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-5 md:mb-6 text-xs">
                        <span className="font-mono uppercase tracking-widest text-verbena-gold">
                            {content.type === 'blog' ? 'Blog Post' : content.type === 'social' ? 'Social Post' : 'Email'}
                        </span>
                        <span className="text-verbena-muted">·</span>
                        <span className="text-verbena-muted">{content.word_count} words</span>
                        <span className="text-verbena-muted">·</span>
                        <span className="text-verbena-muted">{readTime} min read</span>
                    </div>

                    <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl text-verbena-text mb-5 md:mb-6 leading-tight">
                        {content.title}
                    </h1>

                    <div className="text-xs md:text-sm text-verbena-muted mb-8 md:mb-12 pb-6 md:pb-8 border-b border-verbena-border">
                        {content.client?.company_name && (
                            <>By <strong className="text-verbena-text">{content.client.company_name}</strong> · </>
                        )}
                        {formatDate(content.published_at || content.created_at)}
                    </div>

                    <div className="prose prose-verbena max-w-none">
                        {renderBody(content.body)}
                    </div>

                    <div className="mt-12 md:mt-16 pt-8 md:pt-12 border-t border-verbena-border">
                        <div className="bg-verbena-dark text-verbena-cream rounded-lg p-6 md:p-8 text-center">
                            <div className="font-mono text-xs uppercase tracking-widest text-verbena-gold mb-3">
                                Powered By Verbena
                            </div>
                            <h3 className="font-serif text-xl md:text-2xl mb-3">Want content like this?</h3>
                            <p className="text-verbena-cream/70 mb-5 md:mb-6 max-w-md mx-auto text-sm md:text-base">
                                Verbena is an AI-native content studio. Get publish-ready blogs, social posts, and emails for your business.
                            </p>
                            <Link href="/register" className="inline-block bg-verbena-gold text-verbena-dark px-6 py-3 rounded hover:bg-verbena-gold-dark transition text-sm font-medium">
                                Start Free →
                            </Link>
                        </div>
                    </div>
                </article>
            </div>
        </>
    );
}