import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Paperclip, Send, Lock, Star, CheckCircle } from 'lucide-react';

interface Reply {
    id: number;
    message: string;
    is_admin: boolean;
    is_internal: boolean;
    attachment_path: string | null;
    attachment_name: string | null;
    created_at: string;
    user: { name: string } | null;
}

interface Ticket {
    id: number;
    subject: string;
    message: string;
    status: string;
    priority: string;
    internal_notes: string | null;
    satisfaction_rating: number | null;
    created_at: string;
    client: {
        id: number;
        company_name: string;
        user: { name: string; email: string } | null;
    } | null;
    replies: Reply[];
}

interface Props {
    ticket: Ticket;
}

export default function AdminTicketShow({ ticket }: Props) {
    const { data, setData, post, processing, reset, errors } = useForm({
        message: '',
        attachment: null as File | null,
        is_internal: false,
    });

    const notesForm = useForm({
        internal_notes: ticket.internal_notes || '',
    });

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
        });
    };

    const handleReply = (e: React.FormEvent) => {
        e.preventDefault();
        if (!data.message.trim()) return;
        post(`/admin/tickets/${ticket.id}/reply`, {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => {
                reset();
                setData('is_internal', false);
            },
        });
    };

    const handleStatusChange = (status: string) => {
        router.post(`/admin/tickets/${ticket.id}/status`, { status }, { preserveScroll: true });
    };

    const handleSaveNotes = (e: React.FormEvent) => {
        e.preventDefault();
        notesForm.post(`/admin/tickets/${ticket.id}/notes`, { preserveScroll: true });
    };

    return (
        <AdminLayout header={<h1 className="font-serif text-xl sm:text-2xl text-verbena-text">Ticket #{ticket.id}</h1>}>
            <Head title={`${ticket.subject} — Admin`} />

            <div className="mb-5 md:mb-6 text-sm">
                <Link href="/admin/tickets" className="text-verbena-muted hover:text-red-600 transition">
                    ← Back to Tickets
                </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-4 md:space-y-6">
                    {/* Ticket Header */}
                    <div className="bg-white border border-verbena-border rounded-lg p-4 md:p-6">
                        <h1 className="font-serif text-xl md:text-3xl text-verbena-text mb-3">
                            {ticket.subject}
                        </h1>
                        <div className="text-xs md:text-sm text-verbena-muted mb-5 md:mb-6">
                            Opened {formatDate(ticket.created_at)} · {ticket.client?.company_name || 'Unknown client'}
                        </div>

                        <div className="bg-verbena-dark text-verbena-cream rounded-lg p-4 md:p-6">
                            <div className="font-mono text-xs uppercase tracking-widest text-verbena-gold mb-3">
                                Original Message
                            </div>
                            <p className="whitespace-pre-wrap leading-relaxed text-sm md:text-base">
                                {ticket.message}
                            </p>
                        </div>
                    </div>

                    {/* Replies */}
                    {ticket.replies.length > 0 && (
                        <div className="space-y-3 md:space-y-4">
                            {ticket.replies.map((reply) => (
                                <div
                                    key={reply.id}
                                    className={`rounded-lg p-4 md:p-6 border ${
                                        reply.is_internal
                                            ? 'bg-amber-50 border-amber-200'
                                            : reply.is_admin
                                            ? 'bg-verbena-cream border-verbena-gold/30'
                                            : 'bg-white border-verbena-border'
                                    }`}
                                >
                                    <div className="flex items-center justify-between mb-3 gap-3 flex-wrap">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-serif text-sm flex-shrink-0 ${
                                                reply.is_internal
                                                    ? 'bg-amber-500 text-white'
                                                    : reply.is_admin
                                                    ? 'bg-verbena-gold text-verbena-dark'
                                                    : 'bg-verbena-dark text-verbena-cream'
                                            }`}>
                                                {reply.user?.name?.[0]?.toUpperCase() || '?'}
                                            </div>
                                            <div className="min-w-0">
                                                <div className="font-medium text-verbena-text text-sm truncate">
                                                    {reply.user?.name || 'Unknown'}
                                                </div>
                                                <div className="text-xs text-verbena-muted flex items-center gap-1">
                                                    {reply.is_internal ? (
                                                        <>
                                                            <Lock size={10} />
                                                            Internal Note
                                                        </>
                                                    ) : reply.is_admin ? (
                                                        'You (Admin)'
                                                    ) : (
                                                        'Client'
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="text-xs text-verbena-muted whitespace-nowrap">
                                            {formatDate(reply.created_at)}
                                        </div>
                                    </div>
                                    <p className="text-verbena-text whitespace-pre-wrap leading-relaxed text-sm md:text-base mb-2">
                                        {reply.message}
                                    </p>

                                    {reply.attachment_path && (
                                        <a
                                            href={`/storage/${reply.attachment_path}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-2 mt-3 px-3 py-2 bg-white border border-verbena-border rounded-md text-xs text-verbena-text hover:border-verbena-gold transition"
                                        >
                                            <Paperclip size={12} />
                                            {reply.attachment_name || 'Attachment'}
                                        </a>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Reply Form */}
                    <div className="bg-white border border-verbena-border rounded-lg p-4 md:p-6">
                        <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                            <div className="font-mono text-xs uppercase tracking-widest text-red-600">
                                Reply as Admin
                            </div>
                            <label className="flex items-center gap-2 cursor-pointer text-xs text-verbena-muted hover:text-verbena-text transition">
                                <input
                                    type="checkbox"
                                    checked={data.is_internal}
                                    onChange={(e) => setData('is_internal', e.target.checked)}
                                    className="w-4 h-4 accent-amber-500"
                                />
                                <Lock size={12} />
                                Internal note (not sent to client)
                            </label>
                        </div>
                        <form onSubmit={handleReply}>
                            <textarea
                                rows={5}
                                value={data.message}
                                onChange={(e) => setData('message', e.target.value)}
                                placeholder={data.is_internal ? 'Add internal note...' : 'Reply to client...'}
                                className={`w-full border rounded-md px-4 py-3 bg-verbena-bg text-verbena-text focus:outline-none transition resize-none mb-3 text-sm md:text-base ${
                                    data.is_internal
                                        ? 'border-amber-300 focus:border-amber-500 bg-amber-50'
                                        : 'border-verbena-border focus:border-red-400'
                                }`}
                            />

                            <div className="mb-4">
                                <label className="flex items-center gap-2 cursor-pointer text-sm text-verbena-muted hover:text-verbena-text transition">
                                    <Paperclip size={14} />
                                    <span>{data.attachment ? data.attachment.name : 'Attach a file (optional)'}</span>
                                    <input
                                        type="file"
                                        onChange={(e) => setData('attachment', e.target.files?.[0] || null)}
                                        className="hidden"
                                        accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.gif,.zip,.txt"
                                    />
                                </label>
                                {errors.attachment && (
                                    <div className="text-red-600 text-xs mt-1">{errors.attachment}</div>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={processing || !data.message.trim()}
                                className={`inline-flex items-center gap-2 px-6 py-3 rounded-md transition disabled:opacity-50 text-sm md:text-base font-medium ${
                                    data.is_internal
                                        ? 'bg-amber-500 text-white hover:bg-amber-600'
                                        : 'bg-red-600 text-white hover:bg-red-700'
                                }`}
                            >
                                <Send size={16} />
                                {processing ? 'Sending...' : data.is_internal ? 'Save Internal Note' : 'Send Reply'}
                            </button>
                        </form>
                    </div>
                </div>

                {/* Sidebar */}
                <div className="space-y-4 md:space-y-6">
                    {/* Client Info */}
                    <div className="bg-white border border-verbena-border rounded-lg p-4 md:p-6">
                        <div className="font-mono text-xs uppercase tracking-widest text-verbena-muted mb-4">
                            Client
                        </div>
                        <div className="space-y-2 text-sm">
                            <div className="font-medium text-verbena-text">{ticket.client?.company_name}</div>
                            <div className="text-verbena-muted">{ticket.client?.user?.name}</div>
                            <div className="text-verbena-muted text-xs break-all">{ticket.client?.user?.email}</div>
                        </div>
                    </div>

                    {/* Status */}
                    <div className="bg-white border border-verbena-border rounded-lg p-4 md:p-6">
                        <div className="font-mono text-xs uppercase tracking-widest text-verbena-muted mb-4">
                            Update Status
                        </div>
                        <div className="space-y-2">
                            {['open', 'in_progress', 'resolved', 'closed'].map((s) => (
                                <button
                                    key={s}
                                    onClick={() => handleStatusChange(s)}
                                    className={`w-full text-left px-4 py-2 rounded-md text-sm capitalize transition ${
                                        ticket.status === s
                                            ? 'bg-verbena-dark text-verbena-cream'
                                            : 'bg-verbena-bg border border-verbena-border text-verbena-text hover:border-verbena-text'
                                    }`}
                                >
                                    {s.replace('_', ' ')}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Priority */}
                    <div className="bg-white border border-verbena-border rounded-lg p-4 md:p-6">
                        <div className="font-mono text-xs uppercase tracking-widest text-verbena-muted mb-3">
                            Priority
                        </div>
                        <span className={`inline-block text-xs px-3 py-1 rounded font-medium capitalize ${
                            ticket.priority === 'urgent' ? 'text-red-600 bg-red-50' :
                            ticket.priority === 'high' ? 'text-orange-600 bg-orange-50' :
                            ticket.priority === 'low' ? 'text-verbena-muted bg-verbena-cream' :
                            'text-verbena-text bg-verbena-border/50'
                        }`}>
                            {ticket.priority}
                        </span>
                    </div>

                    {/* Satisfaction Rating */}
                    {ticket.satisfaction_rating && (
                        <div className="bg-white border border-verbena-border rounded-lg p-4 md:p-6">
                            <div className="font-mono text-xs uppercase tracking-widest text-verbena-muted mb-3">
                                Client Rating
                            </div>
                            <div className="flex items-center gap-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <Star
                                        key={star}
                                        size={20}
                                        className={star <= ticket.satisfaction_rating! ? 'fill-verbena-gold text-verbena-gold' : 'text-verbena-border'}
                                    />
                                ))}
                            </div>
                            <div className="text-xs text-verbena-muted mt-2">
                                {ticket.satisfaction_rating}/5
                            </div>
                        </div>
                    )}

                    {/* Internal Notes */}
                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 md:p-6">
                        <div className="font-mono text-xs uppercase tracking-widest text-amber-700 mb-3 flex items-center gap-2">
                            <Lock size={12} />
                            Internal Notes
                        </div>
                        <form onSubmit={handleSaveNotes}>
                            <textarea
                                rows={5}
                                value={notesForm.data.internal_notes}
                                onChange={(e) => notesForm.setData('internal_notes', e.target.value)}
                                placeholder="Private notes (only visible to admin)..."
                                className="w-full border border-amber-300 rounded-md px-3 py-2 bg-white text-verbena-text text-sm focus:border-amber-500 focus:outline-none transition resize-none mb-3"
                            />
                            <button
                                type="submit"
                                disabled={notesForm.processing}
                                className="bg-amber-500 text-white px-4 py-2 rounded text-xs font-medium hover:bg-amber-600 transition disabled:opacity-50"
                            >
                                {notesForm.processing ? 'Saving...' : 'Save Notes'}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}