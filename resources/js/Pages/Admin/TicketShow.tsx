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
        <AdminLayout header={<h1 className="font-serif text-xl sm:text-2xl text-gray-900">Ticket #{ticket.id}</h1>}>
            <Head title={`${ticket.subject} — Admin`} />

            <div className="mb-5 md:mb-6 text-sm">
                <Link href="/admin/tickets" className="text-gray-500 hover:text-red-600 transition">
                    ← Back to Tickets
                </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-4 md:space-y-6">
                    {/* Ticket Header */}
                    <div className="bg-white border border-gray-200 rounded-lg p-4 md:p-6">
                        <h1 className="font-serif text-xl md:text-3xl text-gray-900 mb-3">
                            {ticket.subject}
                        </h1>
                        <div className="text-xs md:text-sm text-gray-500 mb-5 md:mb-6">
                            Opened {formatDate(ticket.created_at)} · {ticket.client?.company_name || 'Unknown client'}
                        </div>

                        <div className="bg-gray-900 text-white rounded-lg p-4 md:p-6">
                            <div className="font-mono text-xs uppercase tracking-widest text-red-500 mb-3">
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
                                            ? 'bg-gray-50 border-gray-200'
                                            : reply.is_admin
                                            ? 'bg-gray-50 border-red-300'
                                            : 'bg-white border-gray-200'
                                    }`}
                                >
                                    <div className="flex items-center justify-between mb-3 gap-3 flex-wrap">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-serif text-sm flex-shrink-0 ${
                                                reply.is_internal
                                                    ? 'bg-gray-500 text-white'
                                                    : reply.is_admin
                                                    ? 'bg-gray-900 text-white'
                                                    : 'bg-gray-900 text-white'
                                            }`}>
                                                {reply.user?.name?.[0]?.toUpperCase() || '?'}
                                            </div>
                                            <div className="min-w-0">
                                                <div className="font-medium text-gray-900 text-sm truncate">
                                                    {reply.user?.name || 'Unknown'}
                                                </div>
                                                <div className="text-xs text-gray-500 flex items-center gap-1">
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
                                        <div className="text-xs text-gray-500 whitespace-nowrap">
                                            {formatDate(reply.created_at)}
                                        </div>
                                    </div>
                                    <p className="text-gray-900 whitespace-pre-wrap leading-relaxed text-sm md:text-base mb-2">
                                        {reply.message}
                                    </p>

                                    {reply.attachment_path && (
                                        <a
                                            href={`/files/ticket-attachments/${reply.id}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-2 mt-3 px-3 py-2 bg-white border border-gray-200 rounded-md text-xs text-gray-900 hover:border-red-400 transition"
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
                    <div className="bg-white border border-gray-200 rounded-lg p-4 md:p-6">
                        <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                            <div className="font-mono text-xs uppercase tracking-widest text-red-500">
                                Reply as Admin
                            </div>
                            <label className="flex items-center gap-2 cursor-pointer text-xs text-gray-500 hover:text-gray-900 transition">
                                <input
                                    type="checkbox"
                                    checked={data.is_internal}
                                    onChange={(e) => setData('is_internal', e.target.checked)}
                                    className="w-4 h-4 accent-gray-500"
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
                                className={`w-full border rounded-md px-4 py-3 bg-gray-50 text-gray-900 focus:outline-none transition resize-none mb-3 text-sm md:text-base ${
                                    data.is_internal
                                        ? 'border-gray-300 focus:border-gray-500 bg-gray-50'
                                        : 'border-gray-200 focus:border-red-500'
                                }`}
                            />

                            <div className="mb-4">
                                <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-500 hover:text-gray-900 transition">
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
                                        ? 'bg-gray-500 text-white hover:bg-gray-600'
                                        : 'bg-red-600 text-white hover:bg-gray-800'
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
                    <div className="bg-white border border-gray-200 rounded-lg p-4 md:p-6">
                        <div className="font-mono text-xs uppercase tracking-widest text-gray-500 mb-4">
                            Client
                        </div>
                        <div className="space-y-2 text-sm">
                            <div className="font-medium text-gray-900">{ticket.client?.company_name}</div>
                            <div className="text-gray-500">{ticket.client?.user?.name}</div>
                            <div className="text-gray-500 text-xs break-all">{ticket.client?.user?.email}</div>
                        </div>
                    </div>

                    {/* Status */}
                    <div className="bg-white border border-gray-200 rounded-lg p-4 md:p-6">
                        <div className="font-mono text-xs uppercase tracking-widest text-gray-500 mb-4">
                            Update Status
                        </div>
                        <div className="space-y-2">
                            {['open', 'in_progress', 'resolved', 'closed'].map((s) => (
                                <button
                                    key={s}
                                    onClick={() => handleStatusChange(s)}
                                    className={`w-full text-left px-4 py-2 rounded-md text-sm capitalize transition ${
                                        ticket.status === s
                                            ? 'bg-gray-900 text-white'
                                            : 'bg-gray-50 border border-gray-200 text-gray-900 hover:border-gray-400'
                                    }`}
                                >
                                    {s.replace('_', ' ')}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Priority */}
                    <div className="bg-white border border-gray-200 rounded-lg p-4 md:p-6">
                        <div className="font-mono text-xs uppercase tracking-widest text-gray-500 mb-3">
                            Priority
                        </div>
                        <span className={`inline-block text-xs px-3 py-1 rounded font-medium capitalize ${
                            ticket.priority === 'urgent' ? 'text-red-600 bg-red-50' :
                            ticket.priority === 'high' ? 'text-orange-600 bg-orange-50' :
                            ticket.priority === 'low' ? 'text-gray-500 bg-gray-50' :
                            'text-gray-900 bg-verbena-border/50'
                        }`}>
                            {ticket.priority}
                        </span>
                    </div>

                    {/* Satisfaction Rating */}
                    {ticket.satisfaction_rating && (
                        <div className="bg-white border border-gray-200 rounded-lg p-4 md:p-6">
                            <div className="font-mono text-xs uppercase tracking-widest text-gray-500 mb-3">
                                Client Rating
                            </div>
                            <div className="flex items-center gap-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <Star
                                        key={star}
                                        size={20}
                                        className={star <= ticket.satisfaction_rating! ? 'fill-red-500 text-red-600' : 'text-verbena-border'}
                                    />
                                ))}
                            </div>
                            <div className="text-xs text-gray-500 mt-2">
                                {ticket.satisfaction_rating}/5
                            </div>
                        </div>
                    )}

                    {/* Internal Notes */}
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 md:p-6">
                        <div className="font-mono text-xs uppercase tracking-widest text-gray-700 mb-3 flex items-center gap-2">
                            <Lock size={12} />
                            Internal Notes
                        </div>
                        <form onSubmit={handleSaveNotes}>
                            <textarea
                                rows={5}
                                value={notesForm.data.internal_notes}
                                onChange={(e) => notesForm.setData('internal_notes', e.target.value)}
                                placeholder="Private notes (only visible to admin)..."
                                className="w-full border border-gray-300 rounded-md px-3 py-2 bg-white text-gray-900 text-sm focus:border-gray-500 focus:outline-none transition resize-none mb-3"
                            />
                            <button
                                type="submit"
                                disabled={notesForm.processing}
                                className="bg-gray-500 text-white px-4 py-2 rounded text-xs font-medium hover:bg-gray-600 transition disabled:opacity-50"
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