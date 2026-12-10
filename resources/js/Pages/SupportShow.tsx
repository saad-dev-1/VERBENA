import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, useForm, router } from '@inertiajs/react';
import { useState } from 'react';
import { Star, Paperclip, Send, CheckCircle } from 'lucide-react';

interface Reply {
    id: number;
    message: string;
    is_admin: boolean;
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
    satisfaction_rating: number | null;
    created_at: string;
    replies?: Reply[];
}

interface Props {
    ticket: Ticket;
}

export default function SupportShow({ ticket }: Props) {
    const { data, setData, post, processing, reset, errors } = useForm({
        message: '',
        attachment: null as File | null,
    });
    const [hoveredStar, setHoveredStar] = useState(0);

    const statusColors: Record<string, string> = {
        'open': 'text-amber-600 bg-amber-50',
        'in_progress': 'text-blue-600 bg-blue-50',
        'resolved': 'text-green-600 bg-green-50',
        'closed': 'text-verbena-muted bg-verbena-cream',
    };

    const statusLabels: Record<string, string> = {
        'open': 'Open',
        'in_progress': 'In Progress',
        'resolved': 'Resolved',
        'closed': 'Closed',
    };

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
        post(`/support/${ticket.id}/reply`, {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => reset(),
        });
    };

    const handleRate = (rating: number) => {
        router.post(`/support/${ticket.id}/rate`, { rating }, { preserveScroll: true });
    };

    const isClosed = ticket.status === 'closed';
    const isResolved = ticket.status === 'resolved';
    const showRating = isResolved && !ticket.satisfaction_rating;

    return (
        <AppLayout header={<h1 className="font-serif text-xl sm:text-2xl text-verbena-text">Ticket</h1>}>
            <Head title={`${ticket.subject} — Support`} />

            <div className="mb-5 md:mb-6 text-sm">
                <Link href="/support" className="text-verbena-muted hover:text-verbena-gold transition">
                    ← Back to Support
                </Link>
            </div>

            <div className="max-w-4xl">
                {/* Header */}
                <div className="bg-verbena-surface border border-verbena-border rounded-lg p-4 md:p-6 mb-4 md:mb-6">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-3">
                        <h1 className="font-serif text-xl sm:text-2xl md:text-3xl text-verbena-text">
                            {ticket.subject}
                        </h1>
                        <span className={`self-start text-xs px-3 py-1 rounded font-medium whitespace-nowrap ${statusColors[ticket.status] || statusColors['open']}`}>
                            {statusLabels[ticket.status] || ticket.status}
                        </span>
                    </div>
                    <div className="text-xs md:text-sm text-verbena-muted">
                        Opened {formatDate(ticket.created_at)}
                    </div>
                </div>

                {/* Rating Card */}
                {showRating && (
                    <div className="bg-verbena-gold/5 border border-verbena-gold/30 rounded-lg p-5 md:p-6 mb-4 md:mb-6 text-center">
                        <div className="font-mono text-xs uppercase tracking-[0.25em] text-verbena-gold mb-3">
                            Rate Your Experience
                        </div>
                        <h3 className="font-serif text-xl md:text-2xl text-verbena-text mb-4">
                            How satisfied are you with our support?
                        </h3>
                        <div className="flex justify-center gap-2 mb-3">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    onMouseEnter={() => setHoveredStar(star)}
                                    onMouseLeave={() => setHoveredStar(0)}
                                    onClick={() => handleRate(star)}
                                    className="transition-transform hover:scale-110"
                                >
                                    <Star
                                        size={36}
                                        className={
                                            star <= (hoveredStar || ticket.satisfaction_rating || 0)
                                                ? 'fill-verbena-gold text-verbena-gold'
                                                : 'text-verbena-border'
                                        }
                                        strokeWidth={1.5}
                                    />
                                </button>
                            ))}
                        </div>
                        <div className="text-xs text-verbena-muted">
                            Click a star to rate
                        </div>
                    </div>
                )}

                {/* Already rated */}
                {ticket.satisfaction_rating && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4 md:mb-6 flex items-center gap-3">
                        <CheckCircle size={20} className="text-green-600" />
                        <div className="flex-1">
                            <div className="text-sm text-green-900 font-medium">Thanks for your feedback!</div>
                            <div className="flex items-center gap-0.5 mt-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <Star
                                        key={star}
                                        size={14}
                                        className={star <= ticket.satisfaction_rating! ? 'fill-verbena-gold text-verbena-gold' : 'text-verbena-border'}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Original Message */}
                <div className="bg-verbena-dark text-verbena-cream rounded-lg p-4 md:p-6 mb-4 md:mb-6">
                    <div className="font-mono text-xs uppercase tracking-widest text-verbena-gold mb-3">
                        Your Message
                    </div>
                    <p className="whitespace-pre-wrap leading-relaxed text-sm md:text-base">
                        {ticket.message}
                    </p>
                </div>

                {/* Replies */}
                {ticket.replies && ticket.replies.length > 0 && (
                    <div className="space-y-3 md:space-y-4 mb-4 md:mb-6">
                        {(ticket.replies || []).map((reply) => (
                            <div
                                key={reply.id}
                                className={`rounded-lg p-4 md:p-6 ${
                                    reply.is_admin
                                        ? 'bg-verbena-cream border border-verbena-border'
                                        : 'bg-verbena-surface border border-verbena-border'
                                }`}
                            >
                                <div className="flex items-center justify-between mb-3 gap-3">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-serif text-sm flex-shrink-0 ${
                                            reply.is_admin
                                                ? 'bg-verbena-gold text-verbena-dark'
                                                : 'bg-verbena-dark text-verbena-cream'
                                        }`}>
                                            {reply.user?.name?.[0]?.toUpperCase() || '?'}
                                        </div>
                                        <div className="min-w-0">
                                            <div className="font-medium text-verbena-text text-sm truncate">
                                                {reply.user?.name || 'Unknown'}
                                            </div>
                                            <div className="text-xs text-verbena-muted">
                                                {reply.is_admin ? 'Verbena Support' : 'You'}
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
                                        href={`/files/ticket-attachments/${reply.id}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 mt-3 px-3 py-2 bg-verbena-bg border border-verbena-border rounded-md text-xs text-verbena-text hover:border-verbena-gold transition"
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
                {!isClosed ? (
                    <div className="bg-verbena-surface border border-verbena-border rounded-lg p-4 md:p-6">
                        <div className="font-mono text-xs uppercase tracking-widest text-verbena-gold mb-3">
                            Add Reply
                        </div>
                        <form onSubmit={handleReply}>
                            <textarea
                                rows={4}
                                value={data.message}
                                onChange={(e) => setData('message', e.target.value)}
                                placeholder="Type your reply..."
                                className="w-full border border-verbena-border rounded-md px-4 py-3 bg-verbena-bg text-verbena-text focus:border-verbena-gold focus:outline-none transition resize-none mb-3 text-sm md:text-base"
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
                                <div className="text-xs text-verbena-muted mt-1">
                                    PDF, DOC, PNG, JPG, ZIP, TXT · Max 10 MB
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={processing || !data.message.trim()}
                                className="inline-flex items-center gap-2 bg-verbena-gold text-verbena-dark px-6 py-3 rounded-md hover:bg-verbena-gold-dark transition disabled:opacity-50 disabled:cursor-not-allowed text-sm md:text-base font-medium"
                            >
                                <Send size={16} />
                                {processing ? 'Sending...' : 'Send Reply'}
                            </button>
                        </form>
                    </div>
                ) : (
                    <div className="bg-verbena-cream border border-verbena-border rounded-lg p-4 md:p-6 text-center text-verbena-muted text-sm md:text-base">
                        This ticket is closed. Open a new ticket if you need further help.
                    </div>
                )}
            </div>
        </AppLayout>
    );
}