import AdminLayout from '@/Layouts/AdminLayout';
import { Head, router, Link } from '@inertiajs/react';
import { useState } from 'react';
import { Check, X, Star, Trash2, MessageSquareQuote } from 'lucide-react';

interface Testimonial {
    id: number;
    content: string;
    rating: number | null;
    author_name: string;
    author_role: string | null;
    company_name: string | null;
    status: 'pending' | 'approved' | 'rejected';
    is_featured: boolean;
    rejection_reason: string | null;
    created_at: string;
    client: { id: number; company_name: string } | null;
}

interface Props {
    testimonials: {
        data: Testimonial[];
        current_page: number;
        last_page: number;
        links: { url: string | null; label: string; active: boolean }[];
    };
    stats: {
        pending: number;
        approved: number;
        rejected: number;
        featured: number;
    };
    filters: { status: string };
}

export default function Testimonials({ testimonials, stats, filters }: Props) {
    const [rejectModal, setRejectModal] = useState<Testimonial | null>(null);

    const applyFilter = (status: string) => {
        router.get('/admin/testimonials', { status }, { preserveState: true });
    };

    const handleApprove = (id: number) => {
        if (!confirm('Approve this testimonial?')) return;
        router.post(`/admin/testimonials/${id}/approve`, {}, { preserveScroll: true });
    };

    const handleFeature = (id: number) => {
        router.post(`/admin/testimonials/${id}/feature`, {}, { preserveScroll: true });
    };

    const handleDelete = (id: number) => {
        if (!confirm('Delete this testimonial permanently?')) return;
        router.delete(`/admin/testimonials/${id}`, { preserveScroll: true });
    };

    const statusBadge = (status: string) => {
        const colors: Record<string, string> = {
            pending: 'text-amber-600 bg-amber-50',
            approved: 'text-green-600 bg-green-50',
            rejected: 'text-red-600 bg-red-50',
        };
        return colors[status] || 'text-verbena-muted bg-verbena-cream';
    };

    return (
        <AdminLayout header={<h1 className="font-serif text-xl sm:text-2xl text-verbena-text">Testimonials</h1>}>
            <Head title="Testimonials — Admin" />

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
                <div className="bg-verbena-surface border border-verbena-border rounded-lg p-4">
                    <div className="font-mono text-xs uppercase tracking-widest text-amber-600 mb-2">Pending</div>
                    <div className="font-serif text-2xl md:text-3xl">{stats.pending}</div>
                </div>
                <div className="bg-verbena-surface border border-verbena-border rounded-lg p-4">
                    <div className="font-mono text-xs uppercase tracking-widest text-green-600 mb-2">Approved</div>
                    <div className="font-serif text-2xl md:text-3xl">{stats.approved}</div>
                </div>
                <div className="bg-verbena-surface border border-verbena-border rounded-lg p-4">
                    <div className="font-mono text-xs uppercase tracking-widest text-red-600 mb-2">Rejected</div>
                    <div className="font-serif text-2xl md:text-3xl">{stats.rejected}</div>
                </div>
                <div className="bg-verbena-dark text-verbena-cream rounded-lg p-4">
                    <div className="font-mono text-xs uppercase tracking-widest text-verbena-gold mb-2">Featured</div>
                    <div className="font-serif text-2xl md:text-3xl">{stats.featured}</div>
                </div>
            </div>

            {/* Filters */}
            <div className="flex gap-2 mb-5">
                {['pending', 'approved', 'rejected', 'all'].map((s) => (
                    <button
                        key={s}
                        onClick={() => applyFilter(s)}
                        className={`px-3 py-2 rounded text-xs md:text-sm capitalize transition ${
                            filters.status === s
                                ? 'bg-verbena-dark text-verbena-cream'
                                : 'bg-verbena-surface border border-verbena-border text-verbena-muted hover:border-verbena-text'
                        }`}
                    >
                        {s}
                    </button>
                ))}
            </div>

            {/* List */}
            <div className="bg-verbena-surface border border-verbena-border rounded-lg overflow-hidden">
                {testimonials.data.length === 0 ? (
                    <div className="p-12 text-center text-verbena-muted text-sm">
                        No testimonials found.
                    </div>
                ) : (
                    <div className="divide-y divide-verbena-border">
                        {testimonials.data.map((t) => (
                            <div key={t.id} className="p-4 md:p-5">
                                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                                            <span className="font-medium text-verbena-text">{t.author_name}</span>
                                            {t.author_role && (
                                                <>
                                                    <span className="text-verbena-muted text-xs">·</span>
                                                    <span className="text-xs text-verbena-muted">{t.author_role}</span>
                                                </>
                                            )}
                                            {t.company_name && (
                                                <>
                                                    <span className="text-verbena-muted text-xs">·</span>
                                                    <span className="text-xs text-verbena-muted">{t.company_name}</span>
                                                </>
                                            )}
                                            {t.is_featured && (
                                                <span className="text-xs px-2 py-0.5 rounded bg-verbena-gold text-verbena-dark inline-flex items-center gap-1">
                                                    <Star size={10} /> Featured
                                                </span>
                                            )}
                                        </div>

                                        {t.rating && (
                                            <div className="flex gap-0.5 mb-2">
                                                {[1, 2, 3, 4, 5].map((n) => (
                                                    <Star
                                                        key={n}
                                                        size={12}
                                                        className={n <= t.rating! ? 'fill-verbena-gold text-verbena-gold' : 'text-verbena-border'}
                                                    />
                                                ))}
                                            </div>
                                        )}

                                        <div className="text-sm text-verbena-text leading-relaxed mb-2">
                                            "{t.content}"
                                        </div>

                                        <div className="text-xs text-verbena-muted">
                                            {t.client?.company_name && `From ${t.client.company_name} · `}
                                            {new Date(t.created_at).toLocaleDateString()}
                                        </div>

                                        {t.status === 'rejected' && t.rejection_reason && (
                                            <div className="text-xs text-red-600 mt-2 p-2 bg-red-50 rounded">
                                                <span className="font-medium">Rejected:</span> {t.rejection_reason}
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex flex-col sm:flex-row lg:flex-col gap-2 lg:w-32 flex-shrink-0">
                                        {t.status === 'pending' && (
                                            <>
                                                <button
                                                    onClick={() => handleApprove(t.id)}
                                                    className="inline-flex items-center justify-center gap-1.5 bg-verbena-gold text-verbena-dark px-4 py-2 rounded text-xs hover:bg-verbena-gold-dark transition"
                                                >
                                                    <Check size={14} /> Approve
                                                </button>
                                                <button
                                                    onClick={() => setRejectModal(t)}
                                                    className="inline-flex items-center justify-center gap-1.5 border border-red-300 text-red-600 px-4 py-2 rounded text-xs hover:bg-red-50 transition"
                                                >
                                                    <X size={14} /> Reject
                                                </button>
                                            </>
                                        )}
                                        {t.status === 'approved' && (
                                            <>
                                                <button
                                                    onClick={() => handleFeature(t.id)}
                                                    className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded text-xs transition ${
                                                        t.is_featured
                                                            ? 'bg-verbena-gold text-verbena-dark hover:bg-verbena-gold-dark'
                                                            : 'border border-verbena-border text-verbena-text hover:border-verbena-gold'
                                                    }`}
                                                >
                                                    <Star size={14} className={t.is_featured ? 'fill-current' : ''} />
                                                    {t.is_featured ? 'Unfeature' : 'Feature'}
                                                </button>
                                                <span className="inline-flex items-center justify-center gap-1.5 text-xs text-green-600 px-3 py-1.5 rounded bg-green-50">
                                                    <Check size={14} /> Approved
                                                </span>
                                            </>
                                        )}
                                        <button
                                            onClick={() => handleDelete(t.id)}
                                            className="inline-flex items-center justify-center gap-1.5 border border-red-300 text-red-600 px-4 py-2 rounded text-xs hover:bg-red-50 transition"
                                        >
                                            <Trash2 size={14} /> Delete
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {testimonials.last_page > 1 && (
                    <div className="p-4 border-t border-verbena-border flex flex-wrap gap-1">
                        {testimonials.links.map((link, idx) =>
                            link.url ? (
                                <Link
                                    key={idx}
                                    href={link.url}
                                    className={`px-3 py-1.5 text-xs rounded border transition ${
                                        link.active
                                            ? 'bg-verbena-dark text-verbena-cream border-verbena-dark'
                                            : 'bg-verbena-surface border-verbena-border text-verbena-muted hover:border-verbena-text'
                                    }`}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ) : (
                                <span
                                    key={idx}
                                    className="px-3 py-1.5 text-xs rounded border border-verbena-border text-verbena-muted/50"
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            )
                        )}
                    </div>
                )}
            </div>

            {rejectModal && <RejectModal testimonial={rejectModal} onClose={() => setRejectModal(null)} />}
        </AdminLayout>
    );
}

function RejectModal({ testimonial, onClose }: { testimonial: Testimonial; onClose: () => void }) {
    const [reason, setReason] = useState('');
    const [processing, setProcessing] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!reason.trim()) return;
        setProcessing(true);
        router.post(`/admin/testimonials/${testimonial.id}/reject`, { reason }, {
            preserveScroll: true,
            onSuccess: () => onClose(),
            onFinish: () => setProcessing(false),
        });
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-3 md:p-4">
            <div className="bg-verbena-surface rounded-lg max-w-md w-full">
                <div className="p-4 md:p-6 border-b border-verbena-border flex items-center justify-between">
                    <h3 className="font-serif text-lg md:text-xl text-verbena-text">Reject Testimonial</h3>
                    <button onClick={onClose} className="text-verbena-muted hover:text-verbena-text transition w-8 h-8 flex items-center justify-center">
                        <X size={20} />
                    </button>
                </div>
                <form onSubmit={handleSubmit} className="p-4 md:p-6 space-y-4">
                    <div className="text-sm text-verbena-muted">
                        Rejecting testimonial from <strong>{testimonial.author_name}</strong>.
                    </div>
                    <div>
                        <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">Reason</label>
                        <textarea
                            rows={4}
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            required
                            placeholder="e.g., Not enough detail, sounds generic..."
                            className="w-full border border-verbena-border rounded-md px-3 py-2 bg-verbena-bg text-verbena-text text-sm focus:border-verbena-gold focus:outline-none transition resize-none"
                        />
                    </div>
                    <div className="flex gap-2">
                        <button
                            type="submit"
                            disabled={processing || !reason.trim()}
                            className="flex-1 bg-red-600 text-white px-4 py-2 rounded text-sm hover:bg-red-700 transition disabled:opacity-50"
                        >
                            {processing ? 'Rejecting...' : 'Reject'}
                        </button>
                        <button type="button" onClick={onClose} className="px-4 py-2 rounded text-sm border border-verbena-border hover:border-verbena-text transition">
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}