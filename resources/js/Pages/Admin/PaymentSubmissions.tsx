import AdminLayout from '@/Layouts/AdminLayout';
import { Head, router, Link } from '@inertiajs/react';
import { useState } from 'react';
import { Check, X, ExternalLink, Clock, CheckCircle2, XCircle } from 'lucide-react';

interface Submission {
    id: number;
    amount: string;
    currency: string;
    method: string;
    reference_number: string | null;
    proof_path: string | null;
    proof_original_name: string | null;
    client_notes: string | null;
    status: 'pending' | 'approved' | 'rejected';
    rejection_reason: string | null;
    created_at: string;
    reviewed_at: string | null;
    client: { id: number; company_name: string } | null;
    invoice: { id: number; invoice_number: string; amount: number } | null;
    reviewer: { id: number; name: string } | null;
}

interface Props {
    submissions: {
        data: Submission[];
        current_page: number;
        last_page: number;
        links: { url: string | null; label: string; active: boolean }[];
    };
    stats: {
        pending: number;
        approved: number;
        rejected: number;
        pending_amount: number;
    };
    filters: { status: string; search: string | null };
    methods: Record<string, string>;
}

export default function PaymentSubmissions({ submissions, stats, filters, methods }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [rejectModal, setRejectModal] = useState<Submission | null>(null);

    const applyFilter = (status: string) => {
        router.get('/admin/payment-submissions', { status, search: search || undefined }, { preserveState: true });
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        applyFilter(filters.status);
    };

    const handleApprove = (id: number) => {
        if (!confirm('Approve this payment? The invoice will be marked as paid.')) return;
        router.post(`/admin/payment-submissions/${id}/approve`, {}, { preserveScroll: true });
    };

    return (
        <AdminLayout header={<h1 className="font-serif text-xl sm:text-2xl text-verbena-text">Payment Submissions</h1>}>
            <Head title="Payment Submissions — Admin" />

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
                    <div className="font-mono text-xs uppercase tracking-widest text-verbena-gold mb-2">Pending $</div>
                    <div className="font-serif text-2xl md:text-3xl">${stats.pending_amount.toFixed(0)}</div>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-3 mb-5">
                <div className="flex gap-2">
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
                <form onSubmit={handleSearch} className="flex-1 flex gap-2">
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by company, invoice, reference..."
                        className="flex-1 border border-verbena-border rounded px-3 py-2 bg-verbena-surface text-verbena-text text-sm focus:border-verbena-gold focus:outline-none transition"
                    />
                    <button type="submit" className="bg-verbena-gold text-verbena-dark px-4 py-2 rounded text-sm hover:bg-verbena-gold-dark transition">
                        Search
                    </button>
                </form>
            </div>

            {/* Table */}
            <div className="bg-verbena-surface border border-verbena-border rounded-lg overflow-hidden">
                {submissions.data.length === 0 ? (
                    <div className="p-12 text-center text-verbena-muted text-sm">
                        No submissions found.
                    </div>
                ) : (
                    <div className="divide-y divide-verbena-border">
                        {submissions.data.map((s) => (
                            <div key={s.id} className="p-4 md:p-5">
                                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                                            <span className="font-medium text-verbena-text">{s.client?.company_name ?? 'Unknown'}</span>
                                            <span className="text-verbena-muted text-xs">·</span>
                                            <span className="font-mono text-xs text-verbena-text">{s.invoice?.invoice_number ?? 'N/A'}</span>
                                            <span className="text-verbena-muted text-xs">·</span>
                                            <span className="text-xs text-verbena-muted">{methods[s.method] ?? s.method}</span>
                                        </div>

                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs mb-2">
                                            <div>
                                                <div className="text-verbena-muted">Amount</div>
                                                <div className="font-mono text-verbena-text">${parseFloat(s.amount).toFixed(2)}</div>
                                            </div>
                                            <div>
                                                <div className="text-verbena-muted">Reference</div>
                                                <div className="font-mono text-verbena-text truncate">{s.reference_number || '—'}</div>
                                            </div>
                                            <div>
                                                <div className="text-verbena-muted">Submitted</div>
                                                <div className="text-verbena-text">{new Date(s.created_at).toLocaleDateString()}</div>
                                            </div>
                                            <div>
                                                <div className="text-verbena-muted">Proof</div>
                                                {s.proof_path ? (
                                                    <a
                                                        href={`/storage/${s.proof_path}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-verbena-gold hover:text-verbena-gold-dark inline-flex items-center gap-1"
                                                    >
                                                        View <ExternalLink size={10} />
                                                    </a>
                                                ) : (
                                                    <span className="text-verbena-muted">—</span>
                                                )}
                                            </div>
                                        </div>

                                        {s.client_notes && (
                                            <div className="text-xs text-verbena-muted mt-2 p-2 bg-verbena-bg rounded">
                                                <span className="font-medium">Client notes:</span> {s.client_notes}
                                            </div>
                                        )}

                                        {s.status === 'rejected' && s.rejection_reason && (
                                            <div className="text-xs text-red-600 mt-2 p-2 bg-red-50 rounded">
                                                <span className="font-medium">Rejected:</span> {s.rejection_reason}
                                            </div>
                                        )}

                                        {s.status === 'approved' && s.reviewer && (
                                            <div className="text-xs text-green-600 mt-2">
                                                Approved by {s.reviewer.name} on {s.reviewed_at && new Date(s.reviewed_at).toLocaleDateString()}
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex flex-col sm:flex-row lg:flex-col gap-2 lg:w-32 flex-shrink-0">
                                        {s.status === 'pending' && (
                                            <>
                                                <button
                                                    onClick={() => handleApprove(s.id)}
                                                    className="inline-flex items-center justify-center gap-1.5 bg-verbena-gold text-verbena-dark px-4 py-2 rounded text-xs hover:bg-verbena-gold-dark transition"
                                                >
                                                    <Check size={14} /> Approve
                                                </button>
                                                <button
                                                    onClick={() => setRejectModal(s)}
                                                    className="inline-flex items-center justify-center gap-1.5 border border-red-300 text-red-600 px-4 py-2 rounded text-xs hover:bg-red-50 transition"
                                                >
                                                    <X size={14} /> Reject
                                                </button>
                                            </>
                                        )}
                                        {s.status === 'approved' && (
                                            <span className="inline-flex items-center gap-1.5 text-xs text-green-600 px-3 py-1.5 rounded bg-green-50">
                                                <CheckCircle2 size={14} /> Approved
                                            </span>
                                        )}
                                        {s.status === 'rejected' && (
                                            <span className="inline-flex items-center gap-1.5 text-xs text-red-600 px-3 py-1.5 rounded bg-red-50">
                                                <XCircle size={14} /> Rejected
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Pagination */}
                {submissions.last_page > 1 && (
                    <div className="p-4 border-t border-verbena-border flex flex-wrap gap-1">
                        {submissions.links.map((link, idx) => (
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
                        ))}
                    </div>
                )}
            </div>

            {/* Reject Modal */}
            {rejectModal && (
                <RejectModal
                    submission={rejectModal}
                    onClose={() => setRejectModal(null)}
                />
            )}
        </AdminLayout>
    );
}

function RejectModal({ submission, onClose }: { submission: Submission; onClose: () => void }) {
    const [reason, setReason] = useState('');
    const [processing, setProcessing] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!reason.trim()) return;
        setProcessing(true);
        router.post(`/admin/payment-submissions/${submission.id}/reject`, { reason }, {
            preserveScroll: true,
            onSuccess: () => onClose(),
            onFinish: () => setProcessing(false),
        });
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-3 md:p-4">
            <div className="bg-verbena-surface rounded-lg max-w-md w-full">
                <div className="p-4 md:p-6 border-b border-verbena-border flex items-center justify-between">
                    <h3 className="font-serif text-lg md:text-xl text-verbena-text">Reject Submission</h3>
                    <button onClick={onClose} className="text-verbena-muted hover:text-verbena-text transition w-8 h-8 flex items-center justify-center">
                        <X size={20} />
                    </button>
                </div>
                <form onSubmit={handleSubmit} className="p-4 md:p-6 space-y-4">
                    <div className="text-sm text-verbena-muted">
                        Rejecting payment from <strong>{submission.client?.company_name}</strong> for invoice <strong>{submission.invoice?.invoice_number}</strong>.
                    </div>
                    <div>
                        <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">Reason (will be emailed)</label>
                        <textarea
                            rows={4}
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            required
                            placeholder="e.g., Reference number does not match our records..."
                            className="w-full border border-verbena-border rounded-md px-3 py-2 bg-verbena-bg text-verbena-text text-sm focus:border-verbena-gold focus:outline-none transition resize-none"
                        />
                    </div>
                    <div className="flex gap-2">
                        <button
                            type="submit"
                            disabled={processing || !reason.trim()}
                            className="flex-1 bg-red-600 text-white px-4 py-2 rounded text-sm hover:bg-red-700 transition disabled:opacity-50"
                        >
                            {processing ? 'Rejecting...' : 'Reject & Notify'}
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