import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, router } from '@inertiajs/react';

interface Post { id: number; title: string; slug: string; category: string; status: string; published_at: string | null; created_at: string; }
interface Props { posts: Post[]; }

export default function AdminBlogIndex({ posts }: Props) {
    const formatDate = (dateStr: string | null) => dateStr ? new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '—';

    const handleDelete = (post: Post) => {
        if (!confirm(`Delete "${post.title}"?`)) return;
        router.delete(`/admin/blog/${post.id}`, { preserveScroll: true });
    };

    const handleToggle = (post: Post) => {
        router.post(`/admin/blog/${post.id}/toggle`, {}, { preserveScroll: true });
    };

    return (
        <AdminLayout header={<h1 className="font-serif text-xl sm:text-2xl text-verbena-text">Blog Posts</h1>}>
            <Head title="Blog — Admin" />

            <div className="mb-6 md:mb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                <div>
                    <div className="font-mono text-xs uppercase tracking-widest text-red-600 mb-2">Blog CMS</div>
                    <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl text-verbena-text mb-2">Marketing blog</h2>
                    <p className="text-sm md:text-base text-verbena-muted">{posts.length} posts · {posts.filter(p => p.status === 'published').length} published</p>
                </div>
                <Link href="/admin/blog/create" className="inline-flex items-center justify-center gap-1.5 bg-red-600 text-white px-5 md:px-6 py-2.5 md:py-3 rounded hover:bg-red-700 transition text-xs md:text-sm text-center">+ New Post</Link>
            </div>

            {posts.length > 0 ? (
                <>
                    <div className="lg:hidden space-y-3">
                        {posts.map((post) => (
                            <div key={post.id} className="bg-white border border-verbena-border rounded-lg p-4">
                                <div className="font-medium text-verbena-text mb-2">{post.title}</div>
                                <div className="flex flex-wrap items-center gap-2 text-xs mb-3">
                                    <span className="font-mono uppercase tracking-widest text-verbena-gold">{post.category}</span>
                                    <span className={`px-2 py-0.5 rounded font-medium ${post.status === 'published' ? 'text-green-600 bg-green-50' : 'text-verbena-muted bg-verbena-cream'}`}>{post.status}</span>
                                </div>
                                <div className="text-xs text-verbena-muted mb-3">Published: {formatDate(post.published_at)}</div>
                                <div className="flex gap-2 pt-3 border-t border-verbena-border">
                                    <button onClick={() => handleToggle(post)} className={`flex-1 text-xs px-3 py-2 rounded border ${post.status === 'published' ? 'text-amber-600 border-amber-300' : 'text-green-600 border-green-300'}`}>
                                        {post.status === 'published' ? 'Unpublish' : 'Publish'}
                                    </button>
                                    <Link href={`/admin/blog/${post.id}/edit`} className="flex-1 text-xs text-center px-3 py-2 rounded border border-verbena-border text-verbena-gold">Edit</Link>
                                    <button onClick={() => handleDelete(post)} className="flex-1 text-xs px-3 py-2 rounded border border-red-300 text-red-600">Delete</button>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="hidden lg:block bg-white border border-verbena-border rounded-lg overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-verbena-cream border-b border-verbena-border">
                                    <tr>
                                        <th className="text-left px-6 py-3 font-mono text-xs uppercase tracking-widest text-verbena-muted">Title</th>
                                        <th className="text-left px-6 py-3 font-mono text-xs uppercase tracking-widest text-verbena-muted">Category</th>
                                        <th className="text-left px-6 py-3 font-mono text-xs uppercase tracking-widest text-verbena-muted">Status</th>
                                        <th className="text-left px-6 py-3 font-mono text-xs uppercase tracking-widest text-verbena-muted">Published</th>
                                        <th className="text-right px-6 py-3 font-mono text-xs uppercase tracking-widest text-verbena-muted">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-verbena-border">
                                    {posts.map((post) => (
                                        <tr key={post.id} className="hover:bg-verbena-cream/30 transition">
                                            <td className="px-6 py-4">
                                                <div className="font-medium text-verbena-text truncate max-w-md">{post.title}</div>
                                                <div className="text-xs text-verbena-muted font-mono">{post.slug}</div>
                                            </td>
                                            <td className="px-6 py-4"><span className="text-xs font-mono uppercase tracking-widest text-verbena-gold">{post.category}</span></td>
                                            <td className="px-6 py-4"><span className={`text-xs px-2 py-1 rounded font-medium ${post.status === 'published' ? 'text-green-600 bg-green-50' : 'text-verbena-muted bg-verbena-cream'}`}>{post.status}</span></td>
                                            <td className="px-6 py-4 text-sm text-verbena-muted">{formatDate(post.published_at)}</td>
                                            <td className="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                                                <button onClick={() => handleToggle(post)} className={`text-xs transition ${post.status === 'published' ? 'text-amber-600 hover:text-amber-700' : 'text-green-600 hover:text-green-700'}`}>{post.status === 'published' ? 'Unpublish' : 'Publish'}</button>
                                                <Link href={`/admin/blog/${post.id}/edit`} className="text-xs text-verbena-gold hover:text-verbena-gold-dark transition">Edit</Link>
                                                <button onClick={() => handleDelete(post)} className="text-xs text-red-600 hover:text-red-700 transition">Delete</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            ) : (
                <div className="p-12 text-center text-verbena-muted bg-white border border-verbena-border rounded-lg">No posts yet.</div>
            )}
        </AdminLayout>
    );
}