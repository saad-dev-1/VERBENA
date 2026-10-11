import AdminLayout from '@/Layouts/AdminLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { Plus, X, Save, ArrowLeft } from 'lucide-react';

interface CaseStudy {
    id: number;
    title: string;
    slug: string;
    client_id: number | null;
    industry: string | null;
    excerpt: string | null;
    body: string | null;
    results: { label: string; value: string }[] | null;
    status: 'draft' | 'published';
    is_featured: boolean;
}

interface Client {
    id: number;
    company_name: string;
}

interface Props {
    caseStudy: CaseStudy | null;
    clients: Client[];
}

export default function CaseStudyEdit({ caseStudy, clients }: Props) {
    const isEdit = Boolean(caseStudy);

    const form = useForm({
        title: caseStudy?.title || '',
        client_id: caseStudy?.client_id || null as number | null,
        industry: caseStudy?.industry || '',
        excerpt: caseStudy?.excerpt || '',
        body: caseStudy?.body || '',
        results: caseStudy?.results || [] as { label: string; value: string }[],
        status: caseStudy?.status || 'draft' as 'draft' | 'published',
        is_featured: caseStudy?.is_featured ?? false,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (isEdit) {
            form.post(`/admin/case-studies/${caseStudy!.id}`, { preserveScroll: true });
        } else {
            form.post('/admin/case-studies');
        }
    };

    const addResult = () => {
        form.setData('results', [...form.data.results, { label: '', value: '' }]);
    };

    const updateResult = (index: number, key: 'label' | 'value', value: string) => {
        const updated = [...form.data.results];
        updated[index] = { ...updated[index], [key]: value };
        form.setData('results', updated);
    };

    const removeResult = (index: number) => {
        form.setData('results', form.data.results.filter((_, i) => i !== index));
    };

    return (
        <AdminLayout header={
            <div className="flex items-center gap-3">
                <button onClick={() => router.visit('/admin/case-studies')} className="text-gray-500 hover:text-gray-900 transition">
                    <ArrowLeft size={18} />
                </button>
                <h1 className="font-serif text-xl sm:text-2xl text-gray-900">
                    {isEdit ? 'Edit Case Study' : 'New Case Study'}
                </h1>
            </div>
        }>
            <Head title={isEdit ? `Edit: ${caseStudy!.title} — Admin` : 'New Case Study — Admin'} />

            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main */}
                <div className="lg:col-span-2 space-y-5">
                    <div className="bg-white border border-gray-200 rounded-lg p-5 md:p-6 space-y-5">
                        <div>
                            <label className="font-mono text-xs uppercase tracking-widest text-gray-500 block mb-2">Title</label>
                            <input
                                type="text"
                                value={form.data.title}
                                onChange={(e) => form.setData('title', e.target.value)}
                                className="w-full border border-gray-200 rounded px-4 py-3 bg-gray-50 text-gray-900 focus:border-red-500 focus:outline-none transition text-sm md:text-base"
                                placeholder="How TechFlow tripled organic traffic"
                                required
                            />
                            {form.errors.title && <div className="text-red-600 text-xs mt-1">{form.errors.title}</div>}
                        </div>

                        <div>
                            <label className="font-mono text-xs uppercase tracking-widest text-gray-500 block mb-2">Excerpt (150-200 chars)</label>
                            <textarea
                                rows={2}
                                value={form.data.excerpt}
                                onChange={(e) => form.setData('excerpt', e.target.value)}
                                className="w-full border border-gray-200 rounded px-4 py-3 bg-gray-50 text-gray-900 focus:border-red-500 focus:outline-none transition text-sm resize-none"
                                placeholder="Short summary for cards and previews"
                            />
                        </div>

                        <div>
                            <label className="font-mono text-xs uppercase tracking-widest text-gray-500 block mb-2">Full Story (markdown)</label>
                            <textarea
                                rows={18}
                                value={form.data.body}
                                onChange={(e) => form.setData('body', e.target.value)}
                                className="w-full border border-gray-200 rounded px-4 py-3 bg-gray-50 text-gray-900 focus:border-red-500 focus:outline-none transition text-sm resize-none font-mono"
                                placeholder="## The Challenge&#10;&#10;...&#10;&#10;## The Solution&#10;&#10;...&#10;&#10;## The Results&#10;&#10;..."
                            />
                        </div>

                        {/* Results metrics */}
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <label className="font-mono text-xs uppercase tracking-widest text-gray-500">Result Metrics</label>
                                <button
                                    type="button"
                                    onClick={addResult}
                                    className="inline-flex items-center gap-1 text-xs text-red-600 hover:text-red-700 transition"
                                >
                                    <Plus size={12} /> Add Metric
                                </button>
                            </div>
                            <div className="space-y-2">
                                {form.data.results.map((r, i) => (
                                    <div key={i} className="flex gap-2 items-center">
                                        <input
                                            type="text"
                                            value={r.label}
                                            onChange={(e) => updateResult(i, 'label', e.target.value)}
                                            placeholder="Traffic"
                                            className="flex-1 border border-gray-200 rounded px-3 py-2 bg-gray-50 text-sm"
                                        />
                                        <input
                                            type="text"
                                            value={r.value}
                                            onChange={(e) => updateResult(i, 'value', e.target.value)}
                                            placeholder="+240%"
                                            className="flex-1 border border-gray-200 rounded px-3 py-2 bg-gray-50 text-sm"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => removeResult(i)}
                                            className="w-9 h-9 flex items-center justify-center text-red-600 hover:bg-red-50 rounded transition"
                                        >
                                            <X size={14} />
                                        </button>
                                    </div>
                                ))}
                                {form.data.results.length === 0 && (
                                    <div className="text-xs text-gray-500 italic p-3 bg-gray-50 rounded">No metrics yet. Click "Add Metric" above.</div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar */}
                <div className="space-y-5">
                    <div className="bg-white border border-gray-200 rounded-lg p-5 space-y-4">
                        <div>
                            <label className="font-mono text-xs uppercase tracking-widest text-gray-500 block mb-2">Status</label>
                            <select
                                value={form.data.status}
                                onChange={(e) => form.setData('status', e.target.value as 'draft' | 'published')}
                                className="w-full border border-gray-200 rounded px-3 py-2 bg-gray-50 text-gray-900 text-sm focus:border-red-500 focus:outline-none"
                            >
                                <option value="draft">Draft</option>
                                <option value="published">Published</option>
                            </select>
                        </div>

                        <div>
                            <label className="font-mono text-xs uppercase tracking-widest text-gray-500 block mb-2">Client (optional)</label>
                            <select
                                value={form.data.client_id ?? ''}
                                onChange={(e) => form.setData('client_id', e.target.value ? Number(e.target.value) : null)}
                                className="w-full border border-gray-200 rounded px-3 py-2 bg-gray-50 text-gray-900 text-sm focus:border-red-500 focus:outline-none"
                            >
                                <option value="">— None —</option>
                                {clients.map((c) => (
                                    <option key={c.id} value={c.id}>{c.company_name}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="font-mono text-xs uppercase tracking-widest text-gray-500 block mb-2">Industry</label>
                            <input
                                type="text"
                                value={form.data.industry}
                                onChange={(e) => form.setData('industry', e.target.value)}
                                placeholder="SaaS, Ecommerce..."
                                className="w-full border border-gray-200 rounded px-3 py-2 bg-gray-50 text-sm focus:border-red-500 focus:outline-none"
                            />
                        </div>

                        <label className="flex items-center gap-2 cursor-pointer pt-2">
                            <input
                                type="checkbox"
                                checked={form.data.is_featured}
                                onChange={(e) => form.setData('is_featured', e.target.checked)}
                                className="w-4 h-4 accent-red-500"
                            />
                            <span className="text-sm text-gray-900">Feature on homepage</span>
                        </label>
                    </div>

                    <button
                        type="submit"
                        disabled={form.processing}
                        className="w-full inline-flex items-center justify-center gap-2 bg-gray-900 text-white px-6 py-3 rounded hover:bg-gray-800 transition disabled:opacity-50 text-sm font-medium"
                    >
                        <Save size={16} />
                        {form.processing ? 'Saving...' : (isEdit ? 'Save Changes' : 'Create Case Study')}
                    </button>
                </div>
            </form>
        </AdminLayout>
    );
}