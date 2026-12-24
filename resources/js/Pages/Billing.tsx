import AppLayout from '@/Layouts/AppLayout';
import { Head, router, usePage } from '@inertiajs/react';
import { X, Lock, Upload, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { useState } from 'react';
import { trackUpgrade, trackCancel } from '@/lib/analytics';
import { usePermissions } from '@/hooks/usePermissions';
import { rs, usePlanPrices } from '@/lib/money';

interface Subscription {
    id: number;
    plan: string;
    price: number;
    status: string;
    starts_at: string;
    renews_at: string | null;
    cancelled_at: string | null;
}

interface Invoice {
    id: number;
    invoice_number: string;
    amount: number;
    status: string;
    issued_at: string;
    paid_at: string | null;
}

interface PaymentSubmission {
    id: number;
    amount: string;
    currency: string;
    method: string;
    reference_number: string | null;
    status: 'pending' | 'approved' | 'rejected';
    rejection_reason: string | null;
    created_at: string;
    invoice: { id: number; invoice_number: string } | null;
}

interface PaymentMethodConfig {
    label: string;
    enabled: boolean;
    instructions: string;
    details: Record<string, string>;
}

interface Props {
    subscription: Subscription | null;
    invoices: Invoice[];
    unpaidCount: number;
    usage?: {
        plan: string | null;
        resets_on: string;
        types: Record<string, { used: number; limit: number }>;
    };
    submissions: PaymentSubmission[];
    paymentMethods: Record<string, PaymentMethodConfig>;
}

export default function Billing({
    subscription,
    invoices,
    unpaidCount,
    usage,
    submissions = [],
    paymentMethods = {},
}: Props) {
    const { permissions } = usePermissions();
    const canManage = permissions.canManageBilling;

    const [showUpgrade, setShowUpgrade] = useState(false);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [submitInvoice, setSubmitInvoice] = useState<Invoice | null>(null);
    const [processing, setProcessing] = useState(false);

    const prices = usePlanPrices();
    const plans = [
        { key: 'starter', name: 'Starter', price: prices.starter, features: ['2 blog posts/month', '10 social posts/month', 'Email support'] },
        { key: 'growth', name: 'Growth', price: prices.growth, features: ['4 blog posts/month', '20 social posts/month', '2 emails/month', 'SEO optimization', 'Priority support'] },
        { key: 'premium', name: 'Premium', price: prices.premium, features: ['8 blog posts/month', '40 social posts/month', '4 emails/month', 'Full SEO + strategy', 'Dedicated Slack'] },
    ];

    const currentPlan = subscription?.plan
        ? subscription.plan.charAt(0).toUpperCase() + subscription.plan.slice(1)
        : 'No Plan';

    const formatDate = (dateStr: string | null) => {
        if (!dateStr) return '—';
        return new Date(dateStr).toLocaleDateString('en-US', {
            year: 'numeric', month: 'long', day: 'numeric',
        });
    };

    const daysUntilRenewal = () => {
        if (!subscription?.renews_at) return null;
        const now = new Date();
        const renewal = new Date(subscription.renews_at);
        return Math.max(0, Math.ceil((renewal.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
    };

    const hasPendingForInvoice = (invoiceId: number) =>
        submissions.some((s) => s.invoice?.id === invoiceId && s.status === 'pending');

    const handleUpgrade = (planKey: string) => {
        if (!canManage) return;
        const target = plans.find((p) => p.key === planKey);
        const name = target?.name ?? planKey;
        const isUpgrade = !!target && !!subscription && target.price > subscription.price;
        const message = isUpgrade
            ? `Upgrade to ${name}? We will create an invoice for the ${rs(target!.price - subscription!.price)} difference. Your plan switches once the payment is approved.`
            : `Switch to ${name}? The new price applies from your next invoice.`;
        if (!confirm(message)) return;
        setProcessing(true);
        router.post('/billing/upgrade', { plan: planKey }, {
            preserveScroll: true,
            onSuccess: () => trackUpgrade(subscription?.plan || null, planKey),
            onFinish: () => { setProcessing(false); setShowUpgrade(false); },
        });
    };

    const handleCancel = () => {
        if (!canManage) return;
        if (!confirm('Cancel subscription? You will keep access until end of billing period.')) return;
        setProcessing(true);
        router.post('/billing/cancel', {}, {
            preserveScroll: true,
            onSuccess: () => trackCancel(subscription?.plan || 'unknown'),
            onFinish: () => setProcessing(false),
        });
    };

    const handleResume = () => {
        if (!canManage) return;
        setProcessing(true);
        router.post('/billing/resume', {}, {
            preserveScroll: true,
            onFinish: () => setProcessing(false),
        });
    };

    const isCancelled = subscription?.status === 'cancelled';
    const days = daysUntilRenewal();

    const statusIcon = (status: string) => {
        if (status === 'pending') return <Clock size={14} className="text-amber-600" />;
        if (status === 'approved') return <CheckCircle2 size={14} className="text-green-600" />;
        return <XCircle size={14} className="text-red-600" />;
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
        <AppLayout header={<h1 className="font-serif text-xl sm:text-2xl text-verbena-text">Billing</h1>}>
            <Head title="Billing — Verbena" />

            <div className="mb-6 md:mb-8">
                <div className="font-mono text-xs uppercase tracking-widest text-verbena-gold mb-2">
                    Billing & Subscription
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl text-verbena-text mb-2">
                    Manage your plan.
                </h2>
                {subscription && subscription.renews_at && !isCancelled && (
                    <p className="text-sm md:text-base text-verbena-muted">
                        Your {currentPlan} plan renews on {formatDate(subscription.renews_at)}
                        {days !== null && days <= 7 && (
                            <span className="ml-2 text-amber-600">({days} {days === 1 ? 'day' : 'days'} left)</span>
                        )}
                    </p>
                )}
                {isCancelled && (
                    <p className="text-sm md:text-base text-amber-600">
                        Your subscription is cancelled. Access until {formatDate(subscription?.renews_at)}.
                    </p>
                )}
            </div>

            {unpaidCount > 0 && (
                <div className="mb-5 md:mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0 text-amber-600 font-bold">!</div>
                    <div className="flex-1 min-w-0">
                        <div className="font-medium text-amber-900 mb-1 text-sm md:text-base">
                            {unpaidCount} unpaid {unpaidCount === 1 ? 'invoice' : 'invoices'}
                        </div>
                        <div className="text-xs md:text-sm text-amber-700">
                            Submit payment proof below to clear outstanding invoices.
                        </div>
                    </div>
                </div>
            )}

            {!subscription ? (
                <div className="bg-verbena-surface border border-verbena-border rounded-lg p-8 md:p-12 text-center">
                    <div className="font-serif text-2xl md:text-3xl text-verbena-text mb-3">No active subscription.</div>
                    <p className="text-sm md:text-base text-verbena-muted">Contact support to get started.</p>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6 mb-6 md:mb-8">
                        {/* Current Plan */}
                        <div className="lg:col-span-2 bg-verbena-dark text-verbena-cream rounded-lg p-5 md:p-8">
                            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-5 md:mb-6">
                                <div>
                                    <div className="font-mono text-xs uppercase tracking-widest text-verbena-gold mb-2">Current Plan</div>
                                    <div className="font-serif text-3xl sm:text-4xl md:text-5xl">{currentPlan}</div>
                                    {isCancelled && (
                                        <div className="mt-2 inline-block text-xs px-2 py-1 rounded bg-amber-500/20 text-amber-300">Cancelled</div>
                                    )}
                                </div>
                                <div className="sm:text-right">
                                    <div className="font-serif text-2xl sm:text-3xl">{rs(subscription.price)}</div>
                                    <div className="text-verbena-cream/60 text-xs md:text-sm">per month</div>
                                </div>
                            </div>

                            {canManage && (
                                <div className="flex flex-col sm:flex-row flex-wrap gap-3">
                                    {!isCancelled && (
                                        <button onClick={() => setShowUpgrade(true)} className="bg-verbena-gold text-verbena-dark px-5 md:px-6 py-3 rounded hover:bg-verbena-gold-dark transition text-sm">
                                            Change Plan
                                        </button>
                                    )}
                                    {isCancelled && (
                                        <button onClick={handleResume} disabled={processing} className="bg-verbena-gold text-verbena-dark px-5 md:px-6 py-3 rounded hover:bg-verbena-gold-dark transition text-sm disabled:opacity-50">
                                            {processing ? 'Resuming...' : 'Resume Subscription'}
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Next Payment */}
                        <div className="bg-verbena-surface border border-verbena-border rounded-lg p-5 md:p-6">
                            <div className="font-mono text-xs uppercase tracking-widest text-verbena-muted mb-3 md:mb-4">
                                {isCancelled ? 'Access Until' : 'Next Payment'}
                            </div>
                            <div className="font-serif text-3xl md:text-4xl text-verbena-text mb-2">{rs(subscription.price)}</div>
                            <div className="text-xs md:text-sm text-verbena-muted">
                                {isCancelled ? 'Ends' : 'Due'} {formatDate(subscription.renews_at)}
                            </div>
                        </div>
                    </div>

                    {usage && (
                        <div className="bg-verbena-surface border border-verbena-border rounded-lg p-5 md:p-6 mb-6 md:mb-8">
                            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
                                <div className="font-mono text-xs uppercase tracking-widest text-verbena-muted">This month's content</div>
                                <div className="text-xs text-verbena-muted">Resets {formatDate(usage.resets_on)}</div>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                {Object.entries(usage.types).map(([type, u]) => {
                                    const pct = u.limit > 0 ? Math.min(100, Math.round((u.used / u.limit) * 100)) : 0;
                                    return (
                                        <div key={type}>
                                            <div className="flex justify-between text-sm mb-1.5">
                                                <span className="text-verbena-text capitalize">{type === 'social' ? 'Social posts' : type === 'email' ? 'Emails' : 'Blog posts'}</span>
                                                <span className="text-verbena-muted">{u.limit === 0 ? 'Not in plan' : `${u.used} / ${u.limit}`}</span>
                                            </div>
                                            <div className="h-1.5 rounded-full bg-verbena-border overflow-hidden">
                                                <div className={`h-full rounded-full ${pct >= 100 ? 'bg-red-500' : 'bg-verbena-gold'}`} style={{ width: `${pct}%` }} />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Upgrade Modal */}
                    {showUpgrade && canManage && (
                        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-3 md:p-4">
                            <div className="bg-verbena-surface rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                                <div className="p-4 md:p-6 border-b border-verbena-border flex items-center justify-between sticky top-0 bg-verbena-surface">
                                    <h3 className="font-serif text-xl md:text-2xl text-verbena-text">Change Your Plan</h3>
                                    <button onClick={() => setShowUpgrade(false)} className="text-verbena-muted hover:text-verbena-text transition w-8 h-8 flex items-center justify-center">
                                        <X size={20} />
                                    </button>
                                </div>
                                <div className="p-4 md:p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                                    {plans.map((plan) => {
                                        const isCurrent = subscription.plan === plan.key;
                                        return (
                                            <div key={plan.key} className={`border rounded-lg p-5 md:p-6 ${isCurrent ? 'border-verbena-gold bg-verbena-cream' : 'border-verbena-border'}`}>
                                                <div className="font-serif text-xl md:text-2xl text-verbena-text mb-2">{plan.name}</div>
                                                <div className="font-serif text-3xl md:text-4xl text-verbena-text mb-4">
                                                    {rs(plan.price)}<span className="text-sm text-verbena-muted">/mo</span>
                                                </div>
                                                <ul className="space-y-2 mb-5 md:mb-6 text-sm">
                                                    {plan.features.map((f, i) => (
                                                        <li key={i} className="flex items-start gap-2 text-verbena-muted">
                                                            <span className="text-verbena-gold flex-shrink-0">✓</span>
                                                            <span>{f}</span>
                                                        </li>
                                                    ))}
                                                </ul>
                                                <button
                                                    onClick={() => handleUpgrade(plan.key)}
                                                    disabled={isCurrent || processing}
                                                    className={`w-full px-4 py-3 rounded text-sm transition ${
                                                        isCurrent
                                                            ? 'bg-verbena-muted text-verbena-cream cursor-not-allowed'
                                                            : 'bg-verbena-gold text-verbena-dark hover:bg-verbena-gold-dark'
                                                    } disabled:opacity-50`}
                                                >
                                                    {isCurrent ? 'Current Plan' : 'Switch to ' + plan.name}
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    )}
                </>
            )}

            {/* Invoices */}
            {invoices.length > 0 && (
                <div className="bg-verbena-surface border border-verbena-border rounded-lg overflow-hidden mb-6 md:mb-8">
                    <div className="p-4 md:p-6 border-b border-verbena-border flex items-center justify-between">
                        <h3 className="font-serif text-lg md:text-2xl text-verbena-text">Invoice History</h3>
                        <div className="text-xs md:text-sm text-verbena-muted">{invoices.length} invoices</div>
                    </div>
                    <div className="divide-y divide-verbena-border">
                        {invoices.map((inv) => {
                            const hasPending = hasPendingForInvoice(inv.id);
                            return (
                                <div key={inv.id} className="p-4 md:p-6 hover:bg-verbena-cream/50 transition">
                                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                        <div className="flex-1 min-w-0">
                                            <div className="font-medium text-verbena-text mb-1 font-mono text-xs md:text-sm truncate">{inv.invoice_number}</div>
                                            <div className="text-xs md:text-sm text-verbena-muted">{formatDate(inv.issued_at)}</div>
                                        </div>
                                        <div className="flex items-center gap-3 md:gap-4 flex-wrap">
                                            <div className="font-mono text-verbena-text text-sm">{rs(inv.amount)}</div>
                                            <span className={`text-xs px-3 py-1 rounded font-medium whitespace-nowrap ${inv.status === 'paid' ? 'text-green-600 bg-green-50' : 'text-amber-600 bg-amber-50'}`}>
                                                {inv.status.charAt(0).toUpperCase() + inv.status.slice(1)}
                                            </span>
                                            {inv.status !== 'paid' && canManage && (
                                                hasPending ? (
                                                    <span className="text-xs px-3 py-1.5 rounded bg-amber-100 text-amber-800 inline-flex items-center gap-1">
                                                        <Clock size={12} /> Pending review
                                                    </span>
                                                ) : (
                                                    <button
                                                        onClick={() => setSubmitInvoice(inv)}
                                                        className="text-xs bg-verbena-gold text-verbena-dark px-3 py-1.5 rounded hover:bg-verbena-gold-dark transition"
                                                    >
                                                        Submit Payment
                                                    </button>
                                                )
                                            )}
                                            {canManage && (
                                                <a href={`/billing/invoices/${inv.id}/download`} target="_blank" rel="noopener noreferrer" className="text-xs md:text-sm text-verbena-gold hover:text-verbena-gold-dark transition">
                                                    Download
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* My Payment Submissions */}
            {submissions.length > 0 && (
                <div className="bg-verbena-surface border border-verbena-border rounded-lg overflow-hidden mb-6 md:mb-8">
                    <div className="p-4 md:p-6 border-b border-verbena-border">
                        <h3 className="font-serif text-lg md:text-2xl text-verbena-text">Payment Submissions</h3>
                    </div>
                    <div className="divide-y divide-verbena-border">
                        {submissions.map((s) => (
                            <div key={s.id} className="p-4 md:p-6">
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            {statusIcon(s.status)}
                                            <span className="font-mono text-xs md:text-sm text-verbena-text">{s.invoice?.invoice_number ?? 'N/A'}</span>
                                        </div>
                                        <div className="text-xs text-verbena-muted">
                                            ${parseFloat(s.amount).toFixed(2)} · {s.method.replace('_', ' ')} · {new Date(s.created_at).toLocaleDateString()}
                                        </div>
                                        {s.status === 'rejected' && s.rejection_reason && (
                                            <div className="text-xs text-red-600 mt-1">Reason: {s.rejection_reason}</div>
                                        )}
                                    </div>
                                    <span className={`text-xs px-3 py-1 rounded font-medium ${statusBadge(s.status)}`}>
                                        {s.status.charAt(0).toUpperCase() + s.status.slice(1)}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {subscription && !isCancelled && canManage && (
                <div className="bg-verbena-surface border border-red-200 rounded-lg p-5 md:p-6">
                    <div className="font-mono text-xs uppercase tracking-widest text-red-600 mb-3">Danger Zone</div>
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div>
                            <div className="font-medium text-verbena-text mb-1 text-sm md:text-base">Cancel Subscription</div>
                            <div className="text-xs md:text-sm text-verbena-muted">Your plan will end at the close of the current billing period.</div>
                        </div>
                        <button onClick={handleCancel} disabled={processing} className="border border-red-300 text-red-600 px-5 md:px-6 py-3 rounded hover:bg-red-50 transition text-xs md:text-sm whitespace-nowrap disabled:opacity-50">
                            {processing ? 'Cancelling...' : 'Cancel Plan'}
                        </button>
                    </div>
                </div>
            )}

            {/* Payment Submit Modal */}
            {submitInvoice && (
                <PaymentSubmitModal
                    invoice={submitInvoice}
                    paymentMethods={paymentMethods}
                    onClose={() => setSubmitInvoice(null)}
                />
            )}
        </AppLayout>
    );
}

function PaymentSubmitModal({
    invoice,
    paymentMethods,
    onClose,
}: {
    invoice: Invoice;
    paymentMethods: Record<string, PaymentMethodConfig>;
    onClose: () => void;
}) {
    const availableMethods = Object.entries(paymentMethods).filter(([, c]) => c.enabled);
    const [method, setMethod] = useState(availableMethods[0]?.[0] ?? '');
    const { contactEmail } = usePage().props as any;
    const [reference, setReference] = useState('');
    const [notes, setNotes] = useState('');
    const [proof, setProof] = useState<File | null>(null);
    const [processing, setProcessing] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const selectedConfig = paymentMethods[method];

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setProcessing(true);
        setErrors({});

        const formData = new FormData();
        formData.append('invoice_id', String(invoice.id));
        formData.append('method', method);
        if (reference) formData.append('reference_number', reference);
        if (notes) formData.append('client_notes', notes);
        if (proof) formData.append('proof', proof);

        router.post('/billing/payment-submissions', formData as any, {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => onClose(),
            onError: (errs) => setErrors(errs as Record<string, string>),
            onFinish: () => setProcessing(false),
        });
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-3 md:p-4">
            <div className="bg-verbena-surface rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div className="p-4 md:p-6 border-b border-verbena-border flex items-center justify-between sticky top-0 bg-verbena-surface z-10">
                    <div>
                        <h3 className="font-serif text-lg md:text-2xl text-verbena-text">Submit Payment Proof</h3>
                        <div className="text-xs text-verbena-muted mt-1">
                            Invoice {invoice.invoice_number} · {rs(invoice.amount)}
                        </div>
                        <div className="text-xs text-verbena-muted mt-1">
                            Manual payments only for now. Card payments are coming soon.
                        </div>
                    </div>
                    <button onClick={onClose} className="text-verbena-muted hover:text-verbena-text transition w-8 h-8 flex items-center justify-center">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-4 md:p-6 space-y-5">
                    {/* Method selector */}
                    {availableMethods.length === 0 && (
                        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-xs md:text-sm text-amber-800">
                            Payment details are not set up yet. Please email {contactEmail} and we will send you the account to pay into.
                        </div>
                    )}

                    <div>
                        <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">Payment Method</label>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                            {availableMethods.map(([key, cfg]) => (
                                <button
                                    key={key}
                                    type="button"
                                    onClick={() => setMethod(key)}
                                    className={`px-3.5 py-1.5 rounded-full text-[11px] md:text-xs font-medium transition ${
                                        method === key
                                            ? 'bg-verbena-dark text-verbena-cream'
                                            : 'bg-verbena-bg border border-verbena-border text-verbena-muted hover:border-verbena-text'
                                    }`}
                                >
                                    {cfg.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Selected method details */}
                    {selectedConfig && (
                        <div className="bg-verbena-cream border border-verbena-border rounded-lg p-4">
                            <div className="text-xs md:text-sm text-verbena-text mb-3">{selectedConfig.instructions}</div>
                            {Object.entries(selectedConfig.details).length > 0 && (
                                <div className="space-y-1.5 text-xs">
                                    {Object.entries(selectedConfig.details).map(([label, value]) => (
                                        <div key={label} className="flex justify-between gap-4">
                                            <span className="text-verbena-muted">{label}</span>
                                            <span className="font-mono text-verbena-text text-right">{value}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Reference */}
                    <div>
                        <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">Transaction Reference</label>
                        <input
                            type="text"
                            value={reference}
                            onChange={(e) => setReference(e.target.value)}
                            placeholder="e.g., TXN-123456789 or bank ref"
                            className="w-full border border-verbena-border rounded-md px-4 py-3 bg-verbena-bg text-verbena-text focus:border-verbena-gold focus:outline-none transition text-sm"
                        />
                        {errors.reference_number && <div className="text-red-600 text-xs mt-1">{errors.reference_number}</div>}
                    </div>

                    {/* Proof upload */}
                    <div>
                        <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">Payment Proof (optional)</label>
                        <label className="flex flex-col items-center justify-center gap-2 p-6 border-2 border-dashed border-verbena-border rounded-md hover:border-verbena-gold cursor-pointer transition bg-verbena-bg">
                            <Upload size={20} className="text-verbena-muted" />
                            <div className="text-xs md:text-sm text-verbena-text">
                                {proof ? proof.name : 'Upload screenshot or receipt'}
                            </div>
                            <div className="text-xs text-verbena-muted">JPG · PNG · PDF · WebP · Max 5 MB</div>
                            <input
                                type="file"
                                onChange={(e) => setProof(e.target.files?.[0] || null)}
                                className="hidden"
                                accept=".jpg,.jpeg,.png,.pdf,.webp"
                            />
                        </label>
                        {errors.proof && <div className="text-red-600 text-xs mt-1">{errors.proof}</div>}
                    </div>

                    {/* Notes */}
                    <div>
                        <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">Notes (optional)</label>
                        <textarea
                            rows={3}
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Any additional info for our team..."
                            className="w-full border border-verbena-border rounded-md px-4 py-3 bg-verbena-bg text-verbena-text focus:border-verbena-gold focus:outline-none transition resize-none text-sm"
                        />
                    </div>

                    <div className="bg-verbena-cream border border-verbena-border rounded-lg p-3 text-xs text-verbena-muted flex items-start gap-2">
                        <Lock size={12} className="mt-0.5 flex-shrink-0" />
                        Our team verifies all submissions within 24 hours. You'll get an email once approved.
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 pt-2">
                        <button
                            type="submit"
                            disabled={processing}
                            className="flex-1 bg-verbena-gold text-verbena-dark px-6 py-3 rounded hover:bg-verbena-gold-dark transition disabled:opacity-50 text-sm font-medium"
                        >
                            {processing ? 'Submitting...' : 'Submit Payment'}
                        </button>
                        <button type="button" onClick={onClose} className="px-6 py-3 rounded border border-verbena-border text-verbena-text hover:border-verbena-text transition text-sm">
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}