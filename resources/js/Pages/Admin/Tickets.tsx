import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';

interface Ticket {
    id: number;
    subject: string;
    status: string;
    priority: string;
    client_name: string | null;
    replies_count: number;
    last_reply_at: string | null;
    created_at: string;
}

interface Props {
    tickets: Ticket[];
}

export default function AdminTickets({ tickets }: Props) {
    const [filter, setFilter] = useState('all');
    const filtered = filter === 'all' ? tickets : tickets.filter((t) => t.status === filter);

    const statusColors: Record<string, string> = {
        'open': 'text-amber-600 bg-amber-50',
        'in_progress': 'text-blue-600 bg-blue-50',
        'resolved': 'text-green-600 bg-green-50',
        'closed': 'text-verbena-muted bg-verbena-cream',
    };

    const formatDate = (dateStr: string | null) => {
        if (!dateStr) return '—';
        const diffH = Math.floor((Date.now() - new Date(dateStr).getTime()) / (1000 * 60 * 60));
        if (diffH < 1) return 'Just now';
        if (diffH < 24) return `${diffH}h ago`;
        return `${Math.floor(diffH / 24)}d ago`;
    };

    return (
        <AdminLayout header={<h1 className="font-serif text-xl sm:text-2xl text-verbena-text">Support Tickets</h1>}>
            <Head title="Tickets — Admin" />

            <div className="mb-6 md:mb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                <div>
                    <div className="font-mono text-xs uppercase tracking-widest text-red-600 mb-2">Support Tickets</div>
                    <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl text-verbena-text mb-2">Client support</h2>
                    <p className="text-sm md:text-base text-verbena-muted">{tickets.length} total · {tickets.filter(t => t.status === 'open').length} open</p>
                </div>
                <div className="flex gap-2 flex-wrap">
                    {['all', 'open', 'in_progress', 'resolved', 'closed'].map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-3 md:px-4 py-2 rounded text-xs md:text-sm transition capitalize whitespace-nowrap ${
                                filter === f ? 'bg-verbena-dark text-verbena-cream' : 'bg-white border border-verbena-border text-verbena-muted hover:border-verbena-text'
                            }`}
                        >{f.replace('_', ' ')}</button>
                    ))}
                </div>
            </div>

            {filtered.length > 0 ? (
                <div className="bg-white border border-verbena-border rounded-lg overflow-hidden">
                    <div className="divide-y divide-verbena-border">
                        {filtered.map((ticket) => (
                            <Link key={ticket.id} href={`/admin/tickets/${ticket.id}`} className="block p-4 md:p-6 hover:bg-verbena-cream/30 transition">
                                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                                    <div className="flex-1 min-w-0">
                                        <div className="font-medium text-verbena-text mb-1 text-sm md:text-base">{ticket.subject}</div>
                                        <div className="flex items-center gap-2 md:gap-3 text-xs flex-wrap">
                                            <span className="text-verbena-muted">{ticket.client_name}</span>
                                            <span className="text-verbena-muted">·</span>
                                            <span className="text-verbena-muted">{ticket.replies_count} replies</span>
                                            <span className="text-verbena-muted">·</span>
                                            <span className="text-verbena-muted">{formatDate(ticket.last_reply_at)}</span>
                                        </div>
                                    </div>
                                    <div className="flex sm:flex-col items-start sm:items-end gap-2">
                                        <span className={`text-xs px-3 py-1 rounded font-medium whitespace-nowrap ${statusColors[ticket.status] || statusColors['open']}`}>{ticket.status.replace('_', ' ')}</span>
                                        <span className={`text-xs px-2 py-0.5 rounded font-medium capitalize ${
                                            ticket.priority === 'urgent' ? 'text-red-600 bg-red-50' :
                                            ticket.priority === 'high' ? 'text-orange-600 bg-orange-50' :
                                            'text-verbena-muted bg-verbena-cream'
                                        }`}>{ticket.priority}</span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="p-12 text-center text-verbena-muted bg-white border border-verbena-border rounded-lg">No tickets found.</div>
            )}
        </AdminLayout>
    );
}