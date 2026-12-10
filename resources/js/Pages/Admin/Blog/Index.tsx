import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Plus, Edit, Trash2, Eye, EyeOff, FileText } from 'lucide-react';

interface Post {
    id: number;
    title: string;
    slug: string;
    category: string;
    status: string;
    published_at: string | null;
    created_at: string;
}

interface Props {
    posts: Post[];
}

export default function AdminBlogIndex({ posts }: Props) {
    const formatDate = (dateStr: string | null) =>
        dateStr
            ? new Date(dateStr).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
              })
            : '—';

    const handleDelete = (post: Post) => {
        if (!confirm(`Delete "${post.title}"?`)) return;
        router.delete(`/admin/blog/${post.id}`, { preserveScroll: true });
    };

    const handleToggle = (post: Post) => {
        router.post(`/admin/blog/${post.id}/toggle`, {}, { preserveScroll: true });
    };

    const publishedCount = posts.filter((p) => p.status === 'published').length;

    return (
        <AdminLayout
            header={
                <h1 className="font-serif text-lg sm:text-xl md:text-2xl text-gray-900 truncate">
                    Blog Posts
                </h1>
            }
        >
            <Head title="Blog — Admin" />

            {/* Header */}
            <div className="mb-6 md:mb-8">
                <div className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.2em] text-red-500 mb-2">
                    Blog CMS
                </div>
                <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
                    <div>
                        <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl text-gray-900 mb-1">
                            Marketing blog
                        </h2>
                        <p className="text-xs sm:text-sm text-gray-500">
                            {posts.length} {posts.length === 1 ? 'post' : 'posts'} · {publishedCount} published
                        </p>
                    </div>
                    <Link
                        href="/admin/blog/create"
                        className="inline-flex items-center justify-center gap-1.5 bg-gray-900 text-white px-4 sm:px-5 py-2.5 rounded-md text-xs sm:text-sm font-medium hover:bg-gray-800 transition w-full sm:w-auto shrink-0"
                    >
                        <Plus size={14} strokeWidth={2.5} />
                        New Post
                    </Link>
                </div>
            </div>

            {posts.length > 0 ? (
                <>
                    {/* Mobile cards */}
                    <div className="lg:hidden space-y-3">
                        {posts.map((post) => (
                            <div
                                key={post.id}
                                className="bg-white border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition"
                            >
                                {/* Title */}
                                <h3 className="font-serif text-lg text-gray-900 mb-2 leading-snug">
                                    {post.title}
                                </h3>

                                {/* Meta */}
                                <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[11px] mb-3">
                                    {post.category && (
                                        <span className="font-mono uppercase tracking-wider text-gray-500">
                                            {post.category}
                                        </span>
                                    )}
                                    <span className="text-gray-300">·</span>
                                    <span className="text-gray-500">
                                        {formatDate(post.published_at)}
                                    </span>
                                    <span
                                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium ${
                                            post.status === 'published'
                                                ? 'bg-green-50 text-green-700'
                                                : 'bg-gray-100 text-gray-600'
                                        }`}
                                    >
                                        <span
                                            className={`w-1.5 h-1.5 rounded-full ${
                                                post.status === 'published'
                                                    ? 'bg-green-500'
                                                    : 'bg-gray-400'
                                            }`}
                                        />
                                        {post.status === 'published' ? 'Live' : 'Draft'}
                                    </span>
                                </div>

                                {/* Actions */}
                                <div className="flex items-center gap-1.5 pt-3 border-t border-gray-100">
                                    <a
                                        href={`/blog/${post.slug}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-9 h-9 inline-flex items-center justify-center rounded-md border border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50 transition shrink-0"
                                        title="View"
                                    >
                                        <Eye size={14} />
                                    </a>
                                    <Link
                                        href={`/admin/blog/${post.id}/edit`}
                                        className="flex-1 inline-flex items-center justify-center gap-1.5 bg-gray-900 text-white py-2 rounded-md text-xs font-medium hover:bg-gray-800 transition"
                                    >
                                        <Edit size={12} />
                                        Edit
                                    </Link>
                                    <button
                                        onClick={() => handleToggle(post)}
                                        className={`w-9 h-9 inline-flex items-center justify-center rounded-md border transition shrink-0 ${
                                            post.status === 'published'
                                                ? 'border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
                                                : 'border-green-200 text-green-600 hover:bg-green-50'
                                        }`}
                                        title={post.status === 'published' ? 'Unpublish' : 'Publish'}
                                    >
                                        {post.status === 'published' ? (
                                            <EyeOff size={14} />
                                        ) : (
                                            <Eye size={14} />
                                        )}
                                    </button>
                                    <button
                                        onClick={() => handleDelete(post)}
                                        className="w-9 h-9 inline-flex items-center justify-center rounded-md border border-red-200 text-red-600 hover:bg-red-50 transition shrink-0"
                                        title="Delete"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Desktop table */}
                    <div className="hidden lg:block bg-white border border-gray-200 rounded-lg overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50 border-b border-gray-200">
                                    <tr>
                                        <th className="text-left px-6 py-3 font-mono text-xs uppercase tracking-widest text-gray-500">
                                            Title
                                        </th>
                                        <th className="text-left px-6 py-3 font-mono text-xs uppercase tracking-widest text-gray-500">
                                            Category
                                        </th>
                                        <th className="text-left px-6 py-3 font-mono text-xs uppercase tracking-widest text-gray-500">
                                            Status
                                        </th>
                                        <th className="text-left px-6 py-3 font-mono text-xs uppercase tracking-widest text-gray-500">
                                            Published
                                        </th>
                                        <th className="text-right px-6 py-3 font-mono text-xs uppercase tracking-widest text-gray-500">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {posts.map((post) => (
                                        <tr
                                            key={post.id}
                                            className="hover:bg-gray-50/50 transition"
                                        >
                                            <td className="px-6 py-4">
                                                <div className="font-medium text-gray-900 truncate max-w-md">
                                                    {post.title}
                                                </div>
                                                <div className="text-xs text-gray-400 font-mono mt-0.5">
                                                    /{post.slug}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-xs font-mono uppercase tracking-wider text-gray-500">
                                                    {post.category}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-[11px] font-medium ${
                                                        post.status === 'published'
                                                            ? 'bg-green-50 text-green-700'
                                                            : 'bg-gray-100 text-gray-600'
                                                    }`}
                                                >
                                                    <span
                                                        className={`w-1.5 h-1.5 rounded-full ${
                                                            post.status === 'published'
                                                                ? 'bg-green-500'
                                                                : 'bg-gray-400'
                                                        }`}
                                                    />
                                                    {post.status === 'published' ? 'Live' : 'Draft'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-500">
                                                {formatDate(post.published_at)}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <a
                                                        href={`/blog/${post.slug}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="w-8 h-8 inline-flex items-center justify-center rounded-md border border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50 transition"
                                                        title="View"
                                                    >
                                                        <Eye size={13} />
                                                    </a>
                                                    <Link
                                                        href={`/admin/blog/${post.id}/edit`}
                                                        className="w-8 h-8 inline-flex items-center justify-center rounded-md border border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50 transition"
                                                        title="Edit"
                                                    >
                                                        <Edit size={13} />
                                                    </Link>
                                                    <button
                                                        onClick={() => handleToggle(post)}
                                                        className={`w-8 h-8 inline-flex items-center justify-center rounded-md border transition ${
                                                            post.status === 'published'
                                                                ? 'border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
                                                                : 'border-green-200 text-green-600 hover:bg-green-50'
                                                        }`}
                                                        title={
                                                            post.status === 'published'
                                                                ? 'Unpublish'
                                                                : 'Publish'
                                                        }
                                                    >
                                                        {post.status === 'published' ? (
                                                            <EyeOff size={13} />
                                                        ) : (
                                                            <Eye size={13} />
                                                        )}
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(post)}
                                                        className="w-8 h-8 inline-flex items-center justify-center rounded-md border border-red-200 text-red-600 hover:bg-red-50 transition"
                                                        title="Delete"
                                                    >
                                                        <Trash2 size={13} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            ) : (
                <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
                    <FileText size={32} className="mx-auto text-gray-300 mb-3" />
                    <p className="text-sm text-gray-500 mb-4">No posts yet.</p>
                    <Link
                        href="/admin/blog/create"
                        className="inline-flex items-center gap-1.5 bg-gray-900 text-white px-5 py-2.5 rounded-md text-sm font-medium hover:bg-gray-800 transition"
                    >
                        <Plus size={14} />
                        Write your first post
                    </Link>
                </div>
            )}
        </AdminLayout>
    );
}