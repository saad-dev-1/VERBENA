import SEO from '@/Components/SEO';
import PublicLayout from '@/Layouts/PublicLayout';
import { Link } from '@inertiajs/react';

interface Post {
    id: number;
    title: string;
    slug: string;
    excerpt: string | null;
    category: string;
    author_name: string;
    published_at: string | null;
}

interface Props {
    posts: Post[];
}

export default function Blog({ posts }: Props) {
    const formatDate = (dateStr: string | null) => {
        if (!dateStr) return '';
        return new Date(dateStr).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    return (
        <PublicLayout>
            <SEO
                title="Blog — Insights on Content Strategy"
                description="Strategy, process, and SEO — from the Verbena team."
                keywords="content strategy, SEO, AI content, blog"
            />

            <section className="bg-verbena-dark text-verbena-cream">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 md:py-28 lg:py-40">
                    <div className="font-mono text-xs uppercase tracking-widest text-verbena-gold mb-4 md:mb-6">
                        Blog
                    </div>
                    <h1 className="font-serif text-4xl sm:text-5xl md:text-7xl lg:text-8xl leading-none mb-6 md:mb-8 max-w-4xl">
                        Insights on content.
                    </h1>
                    <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-verbena-cream/70 max-w-2xl">
                        Strategy, process, and SEO — from the Verbena team.
                    </p>
                </div>
            </section>

            <section className="bg-verbena-surface">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
                    {posts.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                            {posts.map((post) => (
                                <Link
                                    key={post.id}
                                    href={`/blog/${post.slug}`}
                                    className="border border-verbena-border rounded-lg p-6 md:p-8 hover:border-verbena-gold transition flex flex-col group"
                                >
                                    <div className="flex items-center gap-3 md:gap-4 mb-3 md:mb-4 text-xs font-mono uppercase tracking-widest flex-wrap">
                                        <span className="text-verbena-gold">{post.category}</span>
                                        <span className="text-verbena-muted">{formatDate(post.published_at)}</span>
                                    </div>
                                    <h2 className="font-serif text-xl md:text-2xl text-verbena-text mb-3 md:mb-4 group-hover:text-verbena-gold transition leading-tight">
                                        {post.title}
                                    </h2>
                                    {post.excerpt && (
                                        <p className="text-sm md:text-base text-verbena-muted mb-5 md:mb-6 flex-grow line-clamp-3">
                                            {post.excerpt}
                                        </p>
                                    )}
                                    <div className="text-sm text-verbena-gold group-hover:translate-x-1 transition-transform">
                                        Read →
                                    </div>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-16">
                            <div className="font-serif text-2xl md:text-3xl text-verbena-text mb-3">
                                No posts yet.
                            </div>
                            <p className="text-sm md:text-base text-verbena-muted">
                                Check back soon for insights on content strategy.
                            </p>
                        </div>
                    )}
                </div>
            </section>
        </PublicLayout>
    );
}