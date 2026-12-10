import SEO from '@/Components/SEO';
import MarkdownBody from '@/Components/MarkdownBody';
import PublicLayout from '@/Layouts/PublicLayout';
import { Link } from '@inertiajs/react';
import Cover, { PhotoCredit, ogImage } from '@/Components/Cover';
import { useStartLink } from '@/hooks/useStartLink';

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
    const start = useStartLink();
    const minutes = Math.max(1, Math.round(post.body.split(/\s+/).length / 220));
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
                image={ogImage('blog', post.slug)}
            />

            <section className="bg-dark-premium grain-overlay text-verbena-cream">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 md:pt-20 pb-24 sm:pb-28 md:pb-32 relative z-10">
                    <Link href="/blog" className="text-sm text-verbena-cream/60 hover:text-verbena-gold transition mb-5 md:mb-6 inline-block">
                        ← Back to Blog
                    </Link>
                    <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-5 md:mb-6 text-xs">
                        <span className="font-mono uppercase tracking-widest text-verbena-gold">
                            {post.category}
                        </span>
                        <span className="text-verbena-cream/50">·</span>
                        <span className="text-verbena-cream/60">{formatDate(post.published_at)}</span>
                        <span className="text-verbena-cream/50">·</span>
                        <span className="text-verbena-cream/60">{minutes} min read</span>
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
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 sm:-mt-20 relative z-10">
                    <Cover kind="blog" slug={post.slug} eager className="aspect-[16/9] sm:aspect-[21/9] rounded-lg shadow-xl shadow-verbena-shadow-lg" />
                    <PhotoCredit kind="blog" slug={post.slug} className="mt-3 text-right" />
                </div>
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
                            href={start.href}
                            className="inline-block bg-verbena-gold text-verbena-dark px-6 md:px-8 py-3 md:py-4 rounded hover:bg-verbena-gold-dark transition text-sm md:text-base"
                        >
                            {start.open ? 'Start Free →' : `${start.label} →`}
                        </Link>
                    </div>
                </div>
            </article>
        </PublicLayout>
    );
}