import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';

interface ContentPiece {
    id: number;
    title: string;
    body: string;
    type: string;
    status: string;
    word_count: number;
    client: {
        id: number;
        company_name: string;
    } | null;
}

interface Props {
    content: ContentPiece;
}

interface FormFields {
    title: string;
    body: string;
    status: string;
    type: string;
}

export default function AdminContentEdit({ content }: Props) {
    const { data, setData, post, processing, errors } = useForm<FormFields>({
        title: content.title,
        body: content.body || '',
        status: content.status,
        type: content.type,
    });

    const formErrors = errors as Record<string, string>;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(`/admin/content/${content.id}`);
    };

    const wordCount = data.body.trim().split(/\s+/).filter(Boolean).length;

    return (
        <AdminLayout header={<h1 className="font-serif text-xl sm:text-2xl text-verbena-text">Edit Content</h1>}>
            <Head title={`Edit: ${content.title} — Admin`} />

            <div className="mb-6 text-sm">
                <Link href="/admin/content" className="inline-flex items-center gap-1.5 text-verbena-muted hover:text-red-600 transition">
                    <ArrowLeft size={14} />
                    Back to Content
                </Link>
            </div>

            <div className="max-w-4xl">
                <div className="mb-6">
                    <div className="font-mono text-xs uppercase tracking-[0.25em] text-red-600 mb-2">
                        Editing Content
                    </div>
                    <h2 className="font-serif text-2xl sm:text-3xl text-verbena-text mb-2">
                        {content.client?.company_name}
                    </h2>
                    <p className="text-sm text-verbena-muted">
                        Content ID: #{content.id} · Original {content.word_count} words
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="bg-white border border-verbena-border rounded-lg p-5 md:p-6 space-y-5">
                        <div>
                            <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">
                                Title
                            </label>
                            <input
                                type="text"
                                value={data.title}
                                onChange={(e) => setData('title', e.target.value)}
                                className="w-full border border-verbena-border rounded-md px-4 py-3 bg-verbena-bg text-verbena-text focus:border-red-400 focus:outline-none transition text-sm md:text-base"
                            />
                            {formErrors.title && <div className="text-red-600 text-xs mt-2">{formErrors.title}</div>}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">
                                    Type
                                </label>
                                <select
                                    value={data.type}
                                    onChange={(e) => setData('type', e.target.value)}
                                    className="w-full border border-verbena-border rounded-md px-4 py-3 bg-verbena-bg text-verbena-text focus:border-red-400 focus:outline-none transition text-sm"
                                >
                                    <option value="blog">Blog Post</option>
                                    <option value="social">Social Post</option>
                                    <option value="email">Email</option>
                                </select>
                            </div>

                            <div>
                                <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">
                                    Status
                                </label>
                                <select
                                    value={data.status}
                                    onChange={(e) => setData('status', e.target.value)}
                                    className="w-full border border-verbena-border rounded-md px-4 py-3 bg-verbena-bg text-verbena-text focus:border-red-400 focus:outline-none transition text-sm"
                                >
                                    <option value="draft">Draft</option>
                                    <option value="review">In Review</option>
                                    <option value="approved">Approved</option>
                                    <option value="published">Published</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted">
                                    Content Body
                                </label>
                                <div className="font-mono text-xs text-verbena-muted">
                                    {wordCount} words
                                </div>
                            </div>
                            <textarea
                                rows={25}
                                value={data.body}
                                onChange={(e) => setData('body', e.target.value)}
                                className="w-full border border-verbena-border rounded-md px-4 py-3 bg-verbena-bg text-verbena-text focus:border-red-400 focus:outline-none transition resize-none font-mono text-xs md:text-sm leading-relaxed"
                                placeholder="Write content here. Use ## for headings, - for lists, **bold** for emphasis."
                            />
                            {formErrors.body && <div className="text-red-600 text-xs mt-2">{formErrors.body}</div>}
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center justify-center gap-2 bg-red-600 text-white px-6 md:px-8 py-3 rounded-md hover:bg-red-700 transition disabled:opacity-50 text-sm md:text-base font-medium"
                        >
                            {processing ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                            {processing ? 'Saving...' : 'Save Changes'}
                        </button>
                        <Link
                            href="/admin/content"
                            className="inline-flex items-center justify-center border border-verbena-border text-verbena-text px-6 md:px-8 py-3 rounded-md hover:border-verbena-text transition text-sm md:text-base"
                        >
                            Cancel
                        </Link>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}