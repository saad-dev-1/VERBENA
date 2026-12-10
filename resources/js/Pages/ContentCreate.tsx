import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { trackContentRequested } from '@/lib/analytics';
import { Loader2 } from 'lucide-react';

interface FormFields {
    type: string;
    title: string;
    topic: string;
    keywords: string;
    notes: string;
    priority: string;
}

interface Usage {
    plan: string | null;
    resets_on: string;
    types: Record<string, { used: number; limit: number }>;
}

export default function ContentCreate({ usage }: { usage: Usage }) {
    const { data, setData, post, processing, errors } = useForm<FormFields>({
        type: 'blog',
        title: '',
        topic: '',
        keywords: '',
        notes: '',
        priority: 'normal',
    });

    const formErrors = errors as Record<string, string>;

    const leftLabel = (type: string) => {
        const u = usage?.types?.[type];
        if (!u) return '';
        if (u.limit === 0) return 'Not in your plan';
        return `${Math.max(0, u.limit - u.used)} of ${u.limit} left this month`;
    };

        const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        trackContentRequested(data.type);
        post('/content/generate');
    };

    return (
        <AppLayout header={<h1 className="font-serif text-xl sm:text-2xl text-verbena-text">New Content Request</h1>}>
            <Head title="New Request — Verbena" />

            <div className="mb-5 md:mb-6 text-sm">
                <Link href="/content" className="text-verbena-muted hover:text-verbena-gold transition">
                    ← Back to Content
                </Link>
            </div>

            <div className="max-w-3xl">
                <div className="mb-6 md:mb-8">
                    <div className="font-mono text-xs uppercase tracking-widest text-verbena-gold mb-2">
                        New Request
                    </div>
                    <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl text-verbena-text mb-2">
                        What do you need?
                    </h2>
                    <p className="text-sm md:text-base text-verbena-muted">
                        AI writes the first draft in about 30 seconds. You can then review it, ask for changes or approve it.
                    </p>
                </div>

                {formErrors.error && (
                    <div className="mb-5 md:mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                        {formErrors.error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5 md:space-y-6">
                    <div>
                        <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-3">
                            Content Type
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 md:gap-3">
                            {[
                                { value: 'blog', label: 'Blog Post' },
                                { value: 'social', label: 'Social Post' },
                                { value: 'email', label: 'Email' },
                            ].map((t) => (
                                <button
                                    key={t.value}
                                    type="button"
                                    onClick={() => setData('type', t.value)}
                                    className={`px-4 py-3 rounded text-sm transition ${
                                        data.type === t.value
                                            ? 'bg-verbena-dark text-verbena-cream border-2 border-verbena-dark'
                                            : 'bg-verbena-surface border border-verbena-border text-verbena-text hover:border-verbena-text'
                                    }`}
                                >
                                    <span className="block">{t.label}</span>
                                    {usage && (
                                        <span className={`block text-[11px] mt-0.5 ${data.type === t.value ? 'text-verbena-cream/70' : 'text-verbena-muted'}`}>
                                            {leftLabel(t.value)}
                                        </span>
                                    )}
                                </button>
                            ))}
                        </div>
                        {formErrors.type && <p className="mt-2 text-sm text-red-600">{formErrors.type}</p>}
                    </div>

                    <div>
                        <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">
                            Working Title
                        </label>
                        <input
                            type="text"
                            value={data.title}
                            onChange={(e) => setData('title', e.target.value)}
                            placeholder="e.g., How to improve your SEO in 2026"
                            className="w-full border border-verbena-border rounded px-4 py-3 bg-verbena-surface text-verbena-text focus:border-verbena-gold focus:outline-none transition text-sm md:text-base"
                        />
                        {formErrors.title && <div className="text-red-600 text-xs mt-2">{formErrors.title}</div>}
                    </div>

                    <div>
                        <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">
                            Topic / Angle
                        </label>
                        <textarea
                            rows={4}
                            value={data.topic}
                            onChange={(e) => setData('topic', e.target.value)}
                            placeholder="What should this content cover? Any specific angle, audience, or key points?"
                            className="w-full border border-verbena-border rounded px-4 py-3 bg-verbena-surface text-verbena-text focus:border-verbena-gold focus:outline-none transition resize-none text-sm md:text-base"
                        />
                        {formErrors.topic && <div className="text-red-600 text-xs mt-2">{formErrors.topic}</div>}
                    </div>

                    <div>
                        <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">
                            Target Keywords (optional)
                        </label>
                        <input
                            type="text"
                            value={data.keywords}
                            onChange={(e) => setData('keywords', e.target.value)}
                            placeholder="e.g., SEO tools, content marketing, AI writing"
                            className="w-full border border-verbena-border rounded px-4 py-3 bg-verbena-surface text-verbena-text focus:border-verbena-gold focus:outline-none transition text-sm md:text-base"
                        />
                    </div>

                    <div>
                        <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-3">
                            Priority
                        </label>
                        <div className="flex flex-wrap gap-2 md:gap-3">
                            {[
                                { value: 'low', label: 'Low' },
                                { value: 'normal', label: 'Normal' },
                                { value: 'high', label: 'High' },
                            ].map((p) => (
                                <button
                                    key={p.value}
                                    type="button"
                                    onClick={() => setData('priority', p.value)}
                                    className={`px-4 py-2 rounded text-sm transition ${
                                        data.priority === p.value
                                            ? 'bg-verbena-gold text-verbena-dark'
                                            : 'bg-verbena-surface border border-verbena-border text-verbena-text hover:border-verbena-text'
                                    }`}
                                >
                                    {p.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">
                            Additional Notes (optional)
                        </label>
                        <textarea
                            rows={3}
                            value={data.notes}
                            onChange={(e) => setData('notes', e.target.value)}
                            placeholder="Any references, tone preferences, or constraints?"
                            className="w-full border border-verbena-border rounded px-4 py-3 bg-verbena-surface text-verbena-text focus:border-verbena-gold focus:outline-none transition resize-none text-sm md:text-base"
                        />
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 md:gap-4 pt-4">
                        <button
                            type="submit"
                            disabled={processing}
                            className="bg-verbena-gold text-verbena-dark px-6 md:px-8 py-3 rounded hover:bg-verbena-gold-dark transition font-medium disabled:opacity-50 disabled:cursor-not-allowed text-sm md:text-base"
                        >
                            {processing ? 'Generating... (10-20s)' : 'Generate Content'}
                        </button>
                        <Link
                            href="/content"
                            className="border border-verbena-border text-verbena-text px-6 md:px-8 py-3 rounded hover:border-verbena-text transition text-center text-sm md:text-base"
                        >
                            Cancel
                        </Link>
                    </div>

                                        {processing && (
                        <div className="p-4 bg-verbena-cream border border-verbena-border rounded-lg text-sm text-verbena-muted flex items-center gap-3">
                            <Loader2 size={16} className="text-verbena-gold animate-spin flex-shrink-0" />
                            <span>AI is writing your draft. This usually takes about 30 seconds. Please keep this page open.</span>
                        </div>
                    )}
                </form>
            </div>
        </AppLayout>
    );
}