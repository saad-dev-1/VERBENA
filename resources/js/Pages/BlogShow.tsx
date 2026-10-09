import SEO from '@/Components/SEO';
import PublicLayout from '@/Layouts/PublicLayout';
import { Link } from '@inertiajs/react';

interface Post {
    id: number;
    title: string;
    slug: string;
    excerpt: string | null;
    body: string;
    category: string;
    author_name: string;
    published_at: string | null;
}

interface Props {
    post: Post;
}

export default function BlogShow({ post }: Props) {
    const formatDate = (dateStr: string | null) => {
        if (!dateStr) return '';
        return new Date(dateStr).toLocaleDateString('en-US', {
            year: 'numeric', month: 'long', day: 'numeric',
        });
    };

    const renderBody = (body: string) => {
        return body.split('\n\n').map((para, i) => {
            if (para.startsWith('### ')) {
                return (
                    <h3 key={i} className="font-serif text-lg md:text-xl text-verbena-text mt-6 md:mt-8 mb-3">
                        {para.replace('### ', '')}
                    </h3>
                );
            }
            if (para.startsWith('## ')) {
                return (
                    <h2 key={i} className="font-serif text-2xl md:text-3xl text-verbena-text mt-8 md:mt-10 mb-3 md:mb-4 leading-tight">
                        {para.replace('## ', '')}
                    </h2>
                );
            }
            if (para.trim() === '---') {
                return <hr key={i} className="my-8 md:my-10 border-verbena-border" />;
            }
            if (para.match(/^\d\./m) || para.match(/^[-*]\s/m)) {
                return (
                    <ul key={i} className="space-y-2 my-4 md:my-5 list-none">
                        {para.split('\n').map((line, j) => {
                            const cleaned = line.replace(/^\d\.\s*/, '').replace(/^[-*]\s*/, '').trim();
                            if (!cleaned) return null;
                            return (
                                <li
                                    key={j}
                                    className="text-verbena-text pl-5 relative before:content-['•'] before:absolute before:left-0 before:text-verbena-gold text-base md:text-lg"
                                    dangerouslySetInnerHTML={{
                                        __html: cleaned.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>'),
                                    }}
                                />
                            );
                        })}
                    </ul>
                );
            }
            return (
                <p key={i} className="text-verbena-text mb-4 md:mb-5 leading-relaxed text-base md:text-lg">
                    {para.replace(/\*\*(.*?)\*\*/g, '$1')}
                </p>
            );
        });
    };

    return (
        <PublicLayout>
            <SEO
                title={post.title}
                description={post.excerpt || post.body.substring(0, 160)}
                keywords={post.category}
                type="article"
            />

            <section className="bg-verbena-dark text-verbena-cream">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 md:py-24 lg:py-32">
                    <Link href="/blog" className="text-sm text-verbena-cream/60 hover:text-verbena-gold transition mb-5 md:mb-6 inline-block">
                        ← Back to Blog
                    </Link>
                    <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-5 md:mb-6 text-xs">
                        <span className="font-mono uppercase tracking-widest text-verbena-gold">
                            {post.category}
                        </span>
                        <span className="text-verbena-cream/50">·</span>
                        <span className="text-verbena-cream/60">{formatDate(post.published_at)}</span>
                    </div>
                    <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl leading-tight mb-5 md:mb-6">
                        {post.title}
                    </h1>
                    <div className="text-xs md:text-sm text-verbena-cream/60">
                        By {post.author_name}
                    </div>
                </div>
            </section>

            <article className="bg-verbena-bg">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
                    {post.excerpt && (
                        <p className="text-lg md:text-xl text-verbena-muted italic mb-8 md:mb-10 pb-8 md:pb-10 border-b border-verbena-border">
                            {post.excerpt}
                        </p>
                    )}
                    <div className="prose prose-verbena max-w-none">
                        {renderBody(post.body)}
                    </div>

                    <div className="mt-12 md:mt-16 pt-8 md:pt-12 border-t border-verbena-border text-center">
                        <div className="font-mono text-xs uppercase tracking-widest text-verbena-gold mb-3">
                            Ready to grow?
                        </div>
                        <h3 className="font-serif text-2xl md:text-3xl text-verbena-text mb-4">
                            Let Verbena handle your content.
                        </h3>
                        <Link
                            href="/register"
                            className="inline-block bg-verbena-gold text-verbena-dark px-6 md:px-8 py-3 md:py-4 rounded hover:bg-verbena-gold-dark transition text-sm md:text-base"
                        >
                            Start Free →
                        </Link>
                    </div>
                </div>
            </article>
        </PublicLayout>
    );
}