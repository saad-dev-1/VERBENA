import SEO from '@/Components/SEO';
import PublicLayout from '@/Layouts/PublicLayout';
import { Link } from '@inertiajs/react';
import PageHero, { Accent } from '@/Components/PageHero';
import Cover from '@/Components/Cover';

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

            <PageHero
                eyebrow="Journal"
                title={<>Notes on <Accent>content.</Accent></>}
                subtitle="Strategy, process and SEO, written by the Verbena team for founders who do their own marketing."
            />

            <section className="bg-verbena-bg">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20">
                    {posts.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                            {posts.map((post) => (
                                <Link
                                    key={post.id}
                                    href={`/blog/${post.slug}`}
                                    className="bg-verbena-surface border border-verbena-border rounded-lg overflow-hidden hover:border-verbena-gold/60 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-verbena-shadow-lg transition-all duration-300 flex flex-col group"
                                >
                                    <Cover kind="blog" slug={post.slug} className="aspect-[16/10] border-b border-verbena-border" />
                                    <div className="p-6 md:p-7 flex flex-col flex-grow">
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