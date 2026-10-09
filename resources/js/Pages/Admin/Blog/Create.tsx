import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, useForm } from '@inertiajs/react';

interface FormFields { title: string; excerpt: string; body: string; category: string; author_name: string; status: string; }

export default function AdminBlogCreate() {
    const { data, setData, post, processing, errors } = useForm<FormFields>({
        title: '', excerpt: '', body: '', category: 'Strategy', author_name: 'Verbena Team', status: 'draft',
    });
    const formErrors = errors as Record<string, string>;
    const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); post('/admin/blog'); };

    return (
        <AdminLayout header={<h1 className="font-serif text-xl sm:text-2xl text-verbena-text">New Blog Post</h1>}>
            <Head title="New Post — Admin" />

            <div className="mb-5 md:mb-6 text-sm">
                <Link href="/admin/blog" className="text-verbena-muted hover:text-red-600 transition">← Back to Blog</Link>
            </div>

            <div className="max-w-4xl">
                <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6">
                    <div className="bg-white border border-verbena-border rounded-lg p-4 md:p-6 space-y-4 md:space-y-6">
                        <div>
                            <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">Title</label>
                            <input type="text" value={data.title} onChange={(e) => setData('title', e.target.value)} className="w-full border border-verbena-border rounded px-4 py-3 bg-verbena-bg text-verbena-text focus:border-red-400 focus:outline-none transition text-sm md:text-base" />
                            {formErrors.title && <div className="text-red-600 text-xs mt-2">{formErrors.title}</div>}
                        </div>

                        <div>
                            <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">Excerpt</label>
                            <textarea rows={3} value={data.excerpt} onChange={(e) => setData('excerpt', e.target.value)} className="w-full border border-verbena-border rounded px-4 py-3 bg-verbena-bg text-verbena-text focus:border-red-400 focus:outline-none transition resize-none text-sm md:text-base" />
                        </div>

                        <div>
                            <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">Body</label>
                            <textarea rows={15} value={data.body} onChange={(e) => setData('body', e.target.value)} placeholder={"## Heading\n\n- List item\n\n**bold**"} className="w-full border border-verbena-border rounded px-4 py-3 bg-verbena-bg text-verbena-text font-mono text-xs md:text-sm focus:border-red-400 focus:outline-none transition resize-none" />
                            {formErrors.body && <div className="text-red-600 text-xs mt-2">{formErrors.body}</div>}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">Category</label>
                                <select value={data.category} onChange={(e) => setData('category', e.target.value)} className="w-full border border-verbena-border rounded px-4 py-3 bg-verbena-bg text-verbena-text focus:border-red-400 focus:outline-none transition text-sm">
                                    <option>Strategy</option><option>Process</option><option>SEO</option><option>AI</option><option>Case Study</option>
                                </select>
                            </div>
                            <div>
                                <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">Author</label>
                                <input type="text" value={data.author_name} onChange={(e) => setData('author_name', e.target.value)} className="w-full border border-verbena-border rounded px-4 py-3 bg-verbena-bg text-verbena-text focus:border-red-400 focus:outline-none transition text-sm" />
                            </div>
                            <div>
                                <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">Status</label>
                                <select value={data.status} onChange={(e) => setData('status', e.target.value)} className="w-full border border-verbena-border rounded px-4 py-3 bg-verbena-bg text-verbena-text focus:border-red-400 focus:outline-none transition text-sm">
                                    <option value="draft">Draft</option><option value="published">Published</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                        <button type="submit" disabled={processing} className="bg-red-600 text-white px-6 md:px-8 py-3 rounded hover:bg-red-700 transition disabled:opacity-50 text-sm md:text-base">{processing ? 'Saving...' : 'Create Post'}</button>
                        <Link href="/admin/blog" className="border border-verbena-border text-verbena-text px-6 md:px-8 py-3 rounded hover:border-verbena-text transition text-center text-sm md:text-base">Cancel</Link>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}