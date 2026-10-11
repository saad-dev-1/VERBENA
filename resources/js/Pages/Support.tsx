import AppLayout from '@/Layouts/AppLayout';
import { Head, Link } from '@inertiajs/react';

interface Ticket {
    id: number;
    subject: string;
    status: string;
    priority: string;
    replies_count: number;
    last_reply_at: string | null;
    created_at: string;
}

interface Props {
    tickets: Ticket[];
}

export default function Support({ tickets }: Props) {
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

    const priorityColors: Record<string, string> = {
        'low': 'text-verbena-muted bg-verbena-cream',
        'normal': 'text-verbena-text bg-verbena-border/50',
        'high': 'text-orange-600 bg-orange-50',
        'urgent': 'text-red-600 bg-red-50',
    };

    const formatDate = (dateStr: string | null) => {
        if (!dateStr) return '—';
        const date = new Date(dateStr);
        const diffH = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60));
        if (diffH < 1) return 'Just now';
        if (diffH < 24) return `${diffH}h ago`;
        const diffD = Math.floor(diffH / 24);
        if (diffD === 1) return '1 day ago';
        if (diffD < 7) return `${diffD} days ago`;
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    const openCount = tickets.filter((t) => t.status === 'open').length;

    return (
        <AppLayout header={<h1 className="font-serif text-xl sm:text-2xl text-verbena-text">Support</h1>}>
            <Head title="Support — Verbena" />

            <div className="mb-6 md:mb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                <div>
                    <div className="font-mono text-xs uppercase tracking-widest text-verbena-gold mb-2">
                        Support
                    </div>
                    <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl text-verbena-text mb-2">
                        How can we help?
                    </h2>
                    <p className="text-sm md:text-base text-verbena-muted">
                        {tickets.length} {tickets.length === 1 ? 'ticket' : 'tickets'}
                        {openCount > 0 && ` · ${openCount} open`}
                    </p>
                </div>
                <Link
                    href="/support/create"
                    className="inline-flex items-center justify-center gap-1.5 bg-verbena-gold text-verbena-dark px-5 md:px-6 py-2.5 md:py-3 rounded hover:bg-verbena-gold-dark transition text-xs md:text-sm text-center"
                >
                    + New Ticket
                </Link>
            </div>

            {tickets.length > 0 ? (
                <div className="bg-verbena-surface border border-verbena-border rounded-lg overflow-hidden">
                    <div className="divide-y divide-verbena-border">
                        {tickets.map((ticket) => (
                            <Link
                                key={ticket.id}
                                href={`/support/${ticket.id}`}
                                className="block p-4 md:p-6 hover:bg-verbena-cream/50 transition"
                            >
                                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4">
                                    <div className="flex-1 min-w-0">
                                        <div className="font-medium text-verbena-text mb-2 text-sm md:text-base lg:text-lg">
                                            {ticket.subject}
                                        </div>
                                        <div className="flex items-center flex-wrap gap-2 md:gap-3 text-xs">
                                            <span className="text-verbena-muted">
                                                {ticket.replies_count} {ticket.replies_count === 1 ? 'reply' : 'replies'}
                                            </span>
                                            <span className="text-verbena-muted">·</span>
                                            <span className="text-verbena-muted">
                                                Updated {formatDate(ticket.last_reply_at || ticket.created_at)}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex sm:flex-col items-start sm:items-end gap-2">
                                        <span className={`text-xs px-3 py-1 rounded font-medium whitespace-nowrap ${statusColors[ticket.status] || statusColors['open']}`}>
                                            {statusLabels[ticket.status] || ticket.status}
                                        </span>
                                        <span className={`text-xs px-2 py-0.5 rounded font-medium capitalize ${priorityColors[ticket.priority] || priorityColors['normal']}`}>
                                            {ticket.priority}
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="bg-verbena-surface border border-verbena-border rounded-lg p-8 md:p-16 text-center">
                    <div className="font-serif text-2xl md:text-3xl text-verbena-text mb-3">
                        No tickets yet.
                    </div>
                    <p className="text-sm md:text-base text-verbena-muted mb-6">
                        Need help? Open a ticket and our team will respond within 24 hours.
                    </p>
                    <Link
                        href="/support/create"
                        className="inline-block bg-verbena-gold text-verbena-dark px-5 md:px-6 py-2.5 md:py-3 rounded hover:bg-verbena-gold-dark transition text-xs md:text-sm"
                    >
                        + Open a Ticket
                    </Link>
                </div>
            )}
        </AppLayout>
    );
}