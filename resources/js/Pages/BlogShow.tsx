import SEO from '@/Components/SEO';
import MarkdownBody from '@/Components/MarkdownBody';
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

    const renderBody = (body: string) => <MarkdownBody body={body} size="lg" />;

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