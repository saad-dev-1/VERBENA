import AdminLayout from '@/Layouts/AdminLayout';
import { Head, router, Link } from '@inertiajs/react';
import { useState } from 'react';
import { X, DollarSign, Users, TrendingUp, Ban, CheckCircle2 } from 'lucide-react';
import { rs } from '@/lib/money';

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
            pending: 'text-gray-600 bg-gray-50',
            active: 'text-green-600 bg-green-50',
            expired: 'text-gray-500 bg-gray-50',
            cancelled: 'text-red-600 bg-red-50',
        };
        return colors[status] || 'text-gray-500 bg-gray-50';
    };

    const formatDate = (d: string | null) => d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';

    return (
        <AdminLayout header={<h1 className="font-serif text-xl sm:text-2xl text-gray-900">Referrals</h1>}>
            <Head title="Referrals — Admin" />

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <div className="font-mono text-xs uppercase tracking-widest text-gray-500 mb-2">Total Referrals</div>
                    <div className="font-serif text-2xl md:text-3xl">{stats.total}</div>
                </div>
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <div className="font-mono text-xs uppercase tracking-widest text-green-600 mb-2">Active</div>
                    <div className="font-serif text-2xl md:text-3xl">{stats.active}</div>
                </div>
                <div className="bg-gray-900 text-white rounded-lg p-4">
                    <div className="font-mono text-xs uppercase tracking-widest text-red-500 mb-2">Pending Payouts</div>
                    <div className="font-serif text-2xl md:text-3xl">{rs(stats.pending_payouts)}</div>
                </div>
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <div className="font-mono text-xs uppercase tracking-widest text-gray-500 mb-2">Total Paid Out</div>
                    <div className="font-serif text-2xl md:text-3xl">{rs(stats.total_paid)}</div>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-nowrap overflow-x-auto scrollbar-hide gap-1 sm:gap-2 mb-5 pb-1 pr-2 pb-1">
                {['all', 'active', 'pending', 'expired', 'cancelled'].map((s) => (
                    <button
                        key={s}
                        onClick={() => applyFilter(s)}
                        className={`px-2.5 sm:px-3.5 py-1.5 rounded-full text-[10px] sm:text-[11px] whitespace-nowrap md:text-xs whitespace-nowrap capitalize font-medium transition ${
                            filters.status === s
                                ? 'bg-gray-900 text-white'
                                : 'bg-white border border-gray-200 text-gray-500 hover:border-gray-400'
                        }`}
                    >
                        {s}
                    </button>
                ))}
            </div>

            {/* Table */}
            <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                {referrals.data.length === 0 ? (
                    <div className="p-12 text-center text-gray-500 text-sm">No referrals found.</div>
                ) : (
                    <div className="divide-y divide-verbena-border">
                        {referrals.data.map((r) => (
                            <div key={r.id} className="p-4 md:p-5">
                                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                                            <span className="font-mono text-xs px-2 py-0.5 bg-gray-50 rounded">{r.code}</span>
                                            <span className={`text-xs px-2 py-0.5 rounded font-medium ${statusBadge(r.status)}`}>{r.status}</span>
                                        </div>
                                        <div className="text-sm text-gray-900 mb-1">
                                            <strong>{r.referrer?.company_name ?? '—'}</strong>
                                            <span className="text-gray-500"> → </span>
                                            <strong>{r.referred?.company_name ?? r.referred_email ?? '—'}</strong>
                                        </div>
                                        <div className="text-xs text-gray-500 flex flex-wrap gap-3">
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
                                                className="inline-flex items-center gap-1.5 bg-gray-900 text-white px-2.5 sm:px-3.5 py-1.5 rounded-full text-[10px] sm:text-[11px] whitespace-nowrap whitespace-nowrap font-medium hover:bg-gray-800 transition"
                                            >
                                                <DollarSign size={12} /> Pay Out
                                            </button>
                                        )}
                                        <button
                                            onClick={() => handleToggle(r.id)}
                                            className="inline-flex items-center gap-1.5 border border-gray-200 text-gray-500 px-2.5 sm:px-3.5 py-1.5 rounded-full text-[10px] sm:text-[11px] whitespace-nowrap whitespace-nowrap font-medium hover:border-gray-400 transition"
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
                    <div className="p-4 border-t border-gray-200 flex flex-wrap gap-1">
                        {referrals.links.map((link, idx) =>
                            link.url ? (
                                <Link
                                    key={idx}
                                    href={link.url}
                                    className={`px-3 py-1.5 text-xs rounded border transition ${
                                        link.active ? 'bg-gray-900 text-white border-red-400' : 'bg-white border-gray-200 text-gray-500 hover:border-gray-400'
                                    }`}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ) : (
                                <span key={idx} className="px-3 py-1.5 text-xs rounded border border-gray-200 text-gray-500/50" dangerouslySetInnerHTML={{ __html: link.label }} />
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
            <div className="bg-white rounded-lg max-w-md w-full">
                <div className="p-4 md:p-6 border-b border-gray-200 flex items-center justify-between">
                    <h3 className="font-serif text-lg md:text-xl text-gray-900">Pay Out Commission</h3>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-900 w-8 h-8 flex items-center justify-center">
                        <X size={20} />
                    </button>
                </div>
                <form onSubmit={handleSubmit} className="p-4 md:p-6 space-y-4">
                    <div className="text-sm text-gray-500">
                        Paying <strong>{referral.referrer?.company_name}</strong>. Pending balance: <strong>{rs(pending)}</strong>
                    </div>
                    <div>
                        <label className="font-mono text-xs uppercase tracking-widest text-gray-500 block mb-2">Amount ($)</label>
                        <input
                            type="number"
                            step="0.01"
                            min="0.01"
                            max={pending}
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            required
                            className="w-full border border-gray-200 rounded px-3 py-2 bg-gray-50 font-mono text-sm focus:border-red-500 focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="font-mono text-xs uppercase tracking-widest text-gray-500 block mb-2">Payment Reference (optional)</label>
                        <input
                            type="text"
                            value={reference}
                            onChange={(e) => setReference(e.target.value)}
                            placeholder="e.g., Bank TXN, Payoneer ID..."
                            className="w-full border border-gray-200 rounded px-3 py-2 bg-gray-50 text-sm focus:border-red-500 focus:outline-none"
                        />
                    </div>
                    <div className="flex gap-2">
                        <button
                            type="submit"
                            disabled={processing || !amount || parseFloat(amount) <= 0 || parseFloat(amount) > pending}
                            className="flex-1 bg-gray-900 text-white px-4 py-2 rounded text-sm font-medium hover:bg-gray-800 transition disabled:opacity-50"
                        >
                            {processing ? 'Recording...' : 'Record Payout'}
                        </button>
                        <button type="button" onClick={onClose} className="px-4 py-2 rounded text-sm border border-gray-200 hover:border-gray-400 transition">
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}