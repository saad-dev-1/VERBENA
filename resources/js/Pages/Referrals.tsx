import AppLayout from '@/Layouts/AppLayout';
import { Head } from '@inertiajs/react';
import { useState } from 'react';
import { Copy, Check, Users, DollarSign, TrendingUp, Clock, Link as LinkIcon } from 'lucide-react';

interface Referral {
    id: number;
    referred_company: string;
    status: 'pending' | 'active' | 'expired' | 'cancelled';
    commission_rate: number;
    total_earned: number;
    total_paid: number;
    pending_balance: number;
    first_payment_at: string | null;
    expires_at: string | null;
    created_at: string;
}

interface Commission {
    id: number;
    invoice_number: string | null;
    invoice_amount: number;
    commission_amount: number;
    status: 'pending' | 'paid';
    paid_at: string | null;
    created_at: string;
}

interface Props {
    referralCode: string | null;
    referralLink?: string;
    stats: {
        total_earned: number;
        total_paid: number;
        pending_balance: number;
        active_referrals: number;
        pending_referrals: number;
        total_referrals: number;
    };
    referrals: Referral[];
    commissions: Commission[];
}

export default function Referrals({ referralCode, referralLink, stats, referrals, commissions }: Props) {
    const [copied, setCopied] = useState<'code' | 'link' | null>(null);

    const copy = (value: string, type: 'code' | 'link') => {
        navigator.clipboard.writeText(value);
        setCopied(type);
        setTimeout(() => setCopied(null), 2000);
    };

    const statusBadge = (status: string) => {
        const colors: Record<string, string> = {
            pending: 'text-amber-600 bg-amber-50',
            active: 'text-green-600 bg-green-50',
            expired: 'text-verbena-muted bg-verbena-cream',
            cancelled: 'text-red-600 bg-red-50',
            paid: 'text-green-600 bg-green-50',
        };
        return colors[status] || 'text-verbena-muted bg-verbena-cream';
    };

    const formatDate = (d: string | null) => d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';

    return (
        <AppLayout header={<h1 className="font-serif text-xl sm:text-2xl text-verbena-text">Referrals</h1>}>
            <Head title="Referrals — Verbena" />

            <div className="mb-6 md:mb-8">
                <div className="font-mono text-xs uppercase tracking-widest text-verbena-gold mb-2">
                    Affiliate Program
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl text-verbena-text mb-2">
                    Earn 20% for 3 months.
                </h2>
                <p className="text-sm md:text-base text-verbena-muted">
                    Share your link. Every client you refer earns you 20% of their subscription for the first 3 months.
                </p>
            </div>

            {/* Referral Code Card */}
            {referralCode && (
                <div className="bg-verbena-dark text-verbena-cream rounded-lg p-6 md:p-8 mb-6">
                    <div className="font-mono text-xs uppercase tracking-widest text-verbena-gold mb-3">
                        Your Referral Code
                    </div>
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div className="font-mono text-3xl md:text-5xl tracking-[0.2em] text-verbena-cream">
                            {referralCode}
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={() => copy(referralCode, 'code')}
                                className="inline-flex items-center gap-2 bg-verbena-gold text-verbena-dark px-4 py-2.5 rounded hover:bg-verbena-gold-dark transition text-sm font-medium"
                            >
                                {copied === 'code' ? <Check size={14} /> : <Copy size={14} />}
                                {copied === 'code' ? 'Copied!' : 'Copy Code'}
                            </button>
                            {referralLink && (
                                <button
                                    onClick={() => copy(referralLink, 'link')}
                                    className="inline-flex items-center gap-2 border border-verbena-cream/30 text-verbena-cream px-4 py-2.5 rounded hover:border-verbena-cream/60 transition text-sm"
                                >
                                    {copied === 'link' ? <Check size={14} /> : <LinkIcon size={14} />}
                                    {copied === 'link' ? 'Copied!' : 'Copy Link'}
                                </button>
                            )}
                        </div>
                    </div>
                    {referralLink && (
                        <div className="mt-4 text-xs text-verbena-cream/50 font-mono truncate">
                            {referralLink}
                        </div>
                    )}
                </div>
            )}

            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
                <div className="bg-verbena-surface border border-verbena-border rounded-lg p-4 md:p-6">
                    <div className="flex items-center gap-2 mb-2">
                        <DollarSign size={14} className="text-verbena-gold" />
                        <div className="font-mono text-[10px] uppercase tracking-widest text-verbena-muted">
                            Total Earned
                        </div>
                    </div>
                    <div className="font-serif text-2xl md:text-3xl text-verbena-text">
                        ${stats.total_earned.toFixed(2)}
                    </div>
                </div>
                <div className="bg-verbena-surface border border-verbena-border rounded-lg p-4 md:p-6">
                    <div className="flex items-center gap-2 mb-2">
                        <Clock size={14} className="text-amber-500" />
                        <div className="font-mono text-[10px] uppercase tracking-widest text-verbena-muted">
                            Pending Balance
                        </div>
                    </div>
                    <div className="font-serif text-2xl md:text-3xl text-verbena-text">
                        ${stats.pending_balance.toFixed(2)}
                    </div>
                </div>
                <div className="bg-verbena-surface border border-verbena-border rounded-lg p-4 md:p-6">
                    <div className="flex items-center gap-2 mb-2">
                        <TrendingUp size={14} className="text-green-600" />
                        <div className="font-mono text-[10px] uppercase tracking-widest text-verbena-muted">
                            Active
                        </div>
                    </div>
                    <div className="font-serif text-2xl md:text-3xl text-verbena-text">
                        {stats.active_referrals}
                    </div>
                </div>
                <div className="bg-verbena-surface border border-verbena-border rounded-lg p-4 md:p-6">
                    <div className="flex items-center gap-2 mb-2">
                        <Users size={14} className="text-verbena-gold" />
                        <div className="font-mono text-[10px] uppercase tracking-widest text-verbena-muted">
                            Total Paid Out
                        </div>
                    </div>
                    <div className="font-serif text-2xl md:text-3xl text-verbena-text">
                        ${stats.total_paid.toFixed(2)}
                    </div>
                </div>
            </div>

            {/* Referrals List */}
            <div className="bg-verbena-surface border border-verbena-border rounded-lg mb-6">
                <div className="p-4 md:p-6 border-b border-verbena-border">
                    <h3 className="font-serif text-lg md:text-2xl text-verbena-text">Your Referrals</h3>
                </div>
                {referrals.length === 0 ? (
                    <div className="p-8 md:p-12 text-center text-verbena-muted text-sm">
                        No referrals yet. Share your link to get started.
                    </div>
                ) : (
                    <div className="divide-y divide-verbena-border">
                        {referrals.map((r) => (
                            <div key={r.id} className="p-4 md:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                <div className="flex-1 min-w-0">
                                    <div className="font-medium text-verbena-text mb-1 truncate">{r.referred_company}</div>
                                    <div className="text-xs text-verbena-muted">
                                        {r.commission_rate}% · {formatDate(r.created_at)}
                                        {r.expires_at && ` · Expires ${formatDate(r.expires_at)}`}
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 flex-wrap">
                                    <div className="text-right">
                                        <div className="text-sm font-mono text-verbena-text">${r.total_earned.toFixed(2)}</div>
                                        <div className="text-xs text-verbena-muted">${r.pending_balance.toFixed(2)} pending</div>
                                    </div>
                                    <span className={`text-xs px-3 py-1 rounded font-medium ${statusBadge(r.status)}`}>
                                        {r.status}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Commission History */}
            <div className="bg-verbena-surface border border-verbena-border rounded-lg">
                <div className="p-4 md:p-6 border-b border-verbena-border">
                    <h3 className="font-serif text-lg md:text-2xl text-verbena-text">Commission History</h3>
                </div>
                {commissions.length === 0 ? (
                    <div className="p-8 md:p-12 text-center text-verbena-muted text-sm">
                        No commissions yet.
                    </div>
                ) : (
                    <div className="divide-y divide-verbena-border">
                        {commissions.map((c) => (
                            <div key={c.id} className="p-4 md:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                <div className="flex-1 min-w-0">
                                    <div className="text-sm text-verbena-text font-mono truncate">
                                        {c.invoice_number ?? '—'}
                                    </div>
                                    <div className="text-xs text-verbena-muted">
                                        Invoice: ${c.invoice_amount.toFixed(2)} · {formatDate(c.created_at)}
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="font-mono text-verbena-gold text-sm">
                                        +${c.commission_amount.toFixed(2)}
                                    </div>
                                    <span className={`text-xs px-3 py-1 rounded font-medium ${statusBadge(c.status)}`}>
                                        {c.status === 'paid' ? 'Paid' : 'Pending'}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}