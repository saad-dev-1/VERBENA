import AdminLayout from '@/Layouts/AdminLayout';
import { Head, router, Link } from '@inertiajs/react';
import { useState } from 'react';
import { X, DollarSign, Users, TrendingUp, Ban, CheckCircle2 } from 'lucide-react';

interface Referral {
    id: number;
    code: string;
    referred_email: string | null;
    commission_rate: string;
    commission_months: number;
    total_earned: string;
    total_paid: string;
    first_payment_at: string | null;
    expires_at: string | null;
    status: 'pending' | 'active' | 'expired' | 'cancelled';
    created_at: string;
    referrer: { id: number; company_name: string } | null;
    referred: { id: number; company_name: string } | null;
}

interface Props {
    referrals: {
        data: Referral[];
        current_page: number;
        last_page: number;
        links: { url: string | null; label: string; active: boolean }[];
    };
    stats: {
        total: number;
        active: number;
        pending: number;
        expired: number;
        total_earned: number;
        total_paid: number;
        pending_payouts: number;
    };
    filters: { status: string };
}

export default function Referrals({ referrals, stats, filters }: Props) {
    const [payoutModal, setPayoutModal] = useState<Referral | null>(null);

    const applyFilter = (status: string) => {
        router.get('/admin/referrals', { status }, { preserveState: true });
    };

    const handleToggle = (id: number) => {
        if (!confirm('Toggle this referral status?')) return;
        router.post(`/admin/referrals/${id}/toggle`, {}, { preserveScroll: true });
    };

    const statusBadge = (status: string) => {
        const colors: Record<string, string> = {
            pending: 'text-amber-600 bg-amber-50',
            active: 'text-green-600 bg-green-50',
            expired: 'text-verbena-muted bg-verbena-cream',
            cancelled: 'text-red-600 bg-red-50',
        };
        return colors[status] || 'text-verbena-muted bg-verbena-cream';
    };

    const formatDate = (d: string | null) => d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';

    return (
        <AdminLayout header={<h1 className="font-serif text-xl sm:text-2xl text-verbena-text">Referrals</h1>}>
            <Head title="Referrals — Admin" />

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
                <div className="bg-verbena-surface border border-verbena-border rounded-lg p-4">
                    <div className="font-mono text-xs uppercase tracking-widest text-verbena-muted mb-2">Total Referrals</div>
                    <div className="font-serif text-2xl md:text-3xl">{stats.total}</div>
                </div>
                <div className="bg-verbena-surface border border-verbena-border rounded-lg p-4">
                    <div className="font-mono text-xs uppercase tracking-widest text-green-600 mb-2">Active</div>
                    <div className="font-serif text-2xl md:text-3xl">{stats.active}</div>
                </div>
                <div className="bg-verbena-dark text-verbena-cream rounded-lg p-4">
                    <div className="font-mono text-xs uppercase tracking-widest text-verbena-gold mb-2">Pending Payouts</div>
                    <div className="font-serif text-2xl md:text-3xl">${stats.pending_payouts.toFixed(0)}</div>
                </div>
                <div className="bg-verbena-surface border border-verbena-border rounded-lg p-4">
                    <div className="font-mono text-xs uppercase tracking-widest text-verbena-muted mb-2">Total Paid Out</div>
                    <div className="font-serif text-2xl md:text-3xl">${stats.total_paid.toFixed(0)}</div>
                </div>
            </div>

            {/* Filters */}
            <div className="flex gap-2 mb-5">
                {['all', 'active', 'pending', 'expired', 'cancelled'].map((s) => (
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

            {/* Table */}
            <div className="bg-verbena-surface border border-verbena-border rounded-lg overflow-hidden">
                {referrals.data.length === 0 ? (
                    <div className="p-12 text-center text-verbena-muted text-sm">No referrals found.</div>
                ) : (
                    <div className="divide-y divide-verbena-border">
                        {referrals.data.map((r) => (
                            <div key={r.id} className="p-4 md:p-5">
                                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                                            <span className="font-mono text-xs px-2 py-0.5 bg-verbena-cream rounded">{r.code}</span>
                                            <span className={`text-xs px-2 py-0.5 rounded font-medium ${statusBadge(r.status)}`}>{r.status}</span>
                                        </div>
                                        <div className="text-sm text-verbena-text mb-1">
                                            <strong>{r.referrer?.company_name ?? '—'}</strong>
                                            <span className="text-verbena-muted"> → </span>
                                            <strong>{r.referred?.company_name ?? r.referred_email ?? '—'}</strong>
                                        </div>
                                        <div className="text-xs text-verbena-muted flex flex-wrap gap-3">
                                            <span>{r.commission_rate}% × {r.commission_months} months</span>
                                            <span>Earned: ${parseFloat(r.total_earned).toFixed(2)}</span>
                                            <span>Paid: ${parseFloat(r.total_paid).toFixed(2)}</span>
                                            {r.expires_at && <span>Expires: {formatDate(r.expires_at)}</span>}
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 flex-wrap">
                                        {r.status === 'active' && parseFloat(r.total_earned) > parseFloat(r.total_paid) && (
                                            <button
                                                onClick={() => setPayoutModal(r)}
                                                className="inline-flex items-center gap-1.5 bg-verbena-gold text-verbena-dark px-3 py-2 rounded text-xs hover:bg-verbena-gold-dark transition"
                                            >
                                                <DollarSign size={12} /> Pay Out
                                            </button>
                                        )}
                                        <button
                                            onClick={() => handleToggle(r.id)}
                                            className="inline-flex items-center gap-1.5 border border-verbena-border text-verbena-muted px-3 py-2 rounded text-xs hover:border-verbena-text transition"
                                        >
                                            {r.status === 'cancelled' ? <CheckCircle2 size={12} /> : <Ban size={12} />}
                                            {r.status === 'cancelled' ? 'Reactivate' : 'Cancel'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {referrals.last_page > 1 && (
                    <div className="p-4 border-t border-verbena-border flex flex-wrap gap-1">
                        {referrals.links.map((link, idx) =>
                            link.url ? (
                                <Link
                                    key={idx}
                                    href={link.url}
                                    className={`px-3 py-1.5 text-xs rounded border transition ${
                                        link.active ? 'bg-verbena-dark text-verbena-cream border-verbena-dark' : 'bg-verbena-surface border-verbena-border text-verbena-muted hover:border-verbena-text'
                                    }`}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ) : (
                                <span key={idx} className="px-3 py-1.5 text-xs rounded border border-verbena-border text-verbena-muted/50" dangerouslySetInnerHTML={{ __html: link.label }} />
                            )
                        )}
                    </div>
                )}
            </div>

            {payoutModal && <PayoutModal referral={payoutModal} onClose={() => setPayoutModal(null)} />}
        </AdminLayout>
    );
}

function PayoutModal({ referral, onClose }: { referral: Referral; onClose: () => void }) {
    const pending = parseFloat(referral.total_earned) - parseFloat(referral.total_paid);
    const [amount, setAmount] = useState(pending.toFixed(2));
    const [reference, setReference] = useState('');
    const [processing, setProcessing] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setProcessing(true);
        router.post(`/admin/referrals/${referral.id}/pay`, {
            amount: parseFloat(amount),
            payment_reference: reference,
        }, {
            preserveScroll: true,
            onSuccess: () => onClose(),
            onFinish: () => setProcessing(false),
        });
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-3 md:p-4">
            <div className="bg-verbena-surface rounded-lg max-w-md w-full">
                <div className="p-4 md:p-6 border-b border-verbena-border flex items-center justify-between">
                    <h3 className="font-serif text-lg md:text-xl text-verbena-text">Pay Out Commission</h3>
                    <button onClick={onClose} className="text-verbena-muted hover:text-verbena-text w-8 h-8 flex items-center justify-center">
                        <X size={20} />
                    </button>
                </div>
                <form onSubmit={handleSubmit} className="p-4 md:p-6 space-y-4">
                    <div className="text-sm text-verbena-muted">
                        Paying <strong>{referral.referrer?.company_name}</strong>. Pending balance: <strong>${pending.toFixed(2)}</strong>
                    </div>
                    <div>
                        <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">Amount ($)</label>
                        <input
                            type="number"
                            step="0.01"
                            min="0.01"
                            max={pending}
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            required
                            className="w-full border border-verbena-border rounded px-3 py-2 bg-verbena-bg font-mono text-sm focus:border-verbena-gold focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">Payment Reference (optional)</label>
                        <input
                            type="text"
                            value={reference}
                            onChange={(e) => setReference(e.target.value)}
                            placeholder="e.g., Bank TXN, Payoneer ID..."
                            className="w-full border border-verbena-border rounded px-3 py-2 bg-verbena-bg text-sm focus:border-verbena-gold focus:outline-none"
                        />
                    </div>
                    <div className="flex gap-2">
                        <button
                            type="submit"
                            disabled={processing || !amount || parseFloat(amount) <= 0 || parseFloat(amount) > pending}
                            className="flex-1 bg-verbena-gold text-verbena-dark px-4 py-2 rounded text-sm font-medium hover:bg-verbena-gold-dark transition disabled:opacity-50"
                        >
                            {processing ? 'Recording...' : 'Record Payout'}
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