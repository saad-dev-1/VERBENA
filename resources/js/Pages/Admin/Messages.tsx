import AdminLayout from '@/Layouts/AdminLayout';
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { Mail, MailOpen, CheckCircle, Trash2, ChevronDown, ChevronUp } from 'lucide-react';

interface Message {
    id: number;
    name: string;
    email: string;
    message: string;
    status: string;
    is_read: boolean;
    is_replied: boolean;
    read_at: string | null;
    replied_at: string | null;
    ip_address: string | null;
    created_at: string;
}

interface Props {
    messages: Message[];
    stats: {
        total: number;
        unread: number;
        unreplied: number;
    };
}

export default function AdminMessages({ messages, stats }: Props) {
    const [filter, setFilter] = useState<'all' | 'unread' | 'unreplied' | 'read'>('all');
    const [expanded, setExpanded] = useState<number | null>(null);
    const [processing, setProcessing] = useState<number | null>(null);

    const filtered = messages.filter((m) => {
        if (filter === 'unread') return !m.is_read;
        if (filter === 'unreplied') return !m.is_replied;
        if (filter === 'read') return m.is_read;
        return true;
    });

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        const now = new Date();
        const diffH = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
        if (diffH < 1) return 'Just now';
        if (diffH < 24) return `${diffH}h ago`;
        const diffD = Math.floor(diffH / 24);
        if (diffD === 1) return 'Yesterday';
        if (diffD < 7) return `${diffD} days ago`;
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    const handleToggle = (msg: Message) => {
        if (expanded === msg.id) {
            setExpanded(null);
        } else {
            setExpanded(msg.id);
            if (!msg.is_read) {
                router.post(`/admin/messages/${msg.id}/read`, {}, { preserveScroll: true });
            }
        }
    };

    const handleMarkReplied = (id: number) => {
        setProcessing(id);
        router.post(`/admin/messages/${id}/replied`, {}, {
            preserveScroll: true,
            onFinish: () => setProcessing(null),
        });
    };

    const handleDelete = (id: number) => {
        if (!confirm('Delete this message permanently?')) return;
        setProcessing(id);
        router.delete(`/admin/messages/${id}`, {
            preserveScroll: true,
            onFinish: () => setProcessing(null),
        });
    };

    return (
        <AdminLayout header={<h1 className="font-serif text-xl sm:text-2xl text-verbena-text">Messages</h1>}>
            <Head title="Messages — Admin" />

            {/* Header */}
            <div className="mb-6 md:mb-8">
                <div className="font-mono text-xs uppercase tracking-[0.25em] text-red-600 mb-2">
                    Contact Messages
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl text-verbena-text mb-2">
                    Client inquiries.
                </h2>
                <p className="text-sm md:text-base text-verbena-muted">
                    {stats.total} total · {stats.unread} unread · {stats.unreplied} awaiting reply
                </p>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-2 mb-5 md:mb-6">
                {[
                    { key: 'all', label: `All (${stats.total})` },
                    { key: 'unread', label: `Unread (${stats.unread})` },
                    { key: 'unreplied', label: `Unreplied (${stats.unreplied})` },
                    { key: 'read', label: 'Read' },
                ].map((f) => (
                    <button
                        key={f.key}
                        onClick={() => setFilter(f.key as any)}
                        className={`px-3 md:px-4 py-2 rounded text-xs md:text-sm transition ${
                            filter === f.key
                                ? 'bg-verbena-dark text-verbena-cream'
                                : 'bg-white border border-verbena-border text-verbena-muted hover:border-verbena-text'
                        }`}
                    >
                        {f.label}
                    </button>
                ))}
            </div>

            {/* Messages */}
            {filtered.length > 0 ? (
                <div className="space-y-3">
                    {filtered.map((msg) => (
                        <div
                            key={msg.id}
                            className={`bg-white border rounded-lg overflow-hidden transition-all duration-300 ${
                                !msg.is_read ? 'border-red-300 shadow-sm' : 'border-verbena-border'
                            }`}
                        >
                            {/* Header Row */}
                            <button
                                onClick={() => handleToggle(msg)}
                                className="w-full p-4 md:p-5 flex items-start justify-between gap-4 hover:bg-verbena-cream/30 transition text-left"
                            >
                                <div className="flex items-start gap-3 md:gap-4 flex-1 min-w-0">
                                    <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${
                                        !msg.is_read ? 'bg-red-100 text-red-600' : 'bg-verbena-cream text-verbena-muted'
                                    }`}>
                                        {!msg.is_read ? <Mail size={16} /> : <MailOpen size={16} />}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                                            <span className="font-medium text-verbena-text text-sm md:text-base">
                                                {msg.name}
                                            </span>
                                            {!msg.is_read && (
                                                <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-red-100 text-red-600 font-semibold">
                                                    New
                                                </span>
                                            )}
                                            {msg.is_replied && (
                                                <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-green-100 text-green-700 font-semibold flex items-center gap-1">
                                                    <CheckCircle size={10} />
                                                    Replied
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-xs text-verbena-muted truncate mb-1">
                                            {msg.email}
                                        </div>
                                        <div className={`text-sm text-verbena-muted ${expanded === msg.id ? '' : 'truncate'}`}>
                                            {msg.message}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex flex-col items-end gap-2 flex-shrink-0">
                                    <div className="text-xs text-verbena-muted whitespace-nowrap">
                                        {formatDate(msg.created_at)}
                                    </div>
                                    {expanded === msg.id ? <ChevronUp size={16} className="text-verbena-muted" /> : <ChevronDown size={16} className="text-verbena-muted" />}
                                </div>
                            </button>

                            {/* Expanded Content */}
                            {expanded === msg.id && (
                                <div className="border-t border-verbena-border bg-verbena-cream/30 p-4 md:p-5">
                                    <div className="mb-4">
                                        <div className="font-mono text-[10px] uppercase tracking-widest text-verbena-muted mb-2">
                                            Full Message
                                        </div>
                                        <p className="text-sm text-verbena-text whitespace-pre-wrap leading-relaxed">
                                            {msg.message}
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                                        <div>
                                            <div className="font-mono text-[10px] uppercase tracking-widest text-verbena-muted mb-1">
                                                Email
                                            </div>
                                            <a
                                                href={`mailto:${msg.email}?subject=Re: Your inquiry to Verbena`}
                                                className="text-sm text-red-600 hover:text-red-700 break-all"
                                            >
                                                {msg.email}
                                            </a>
                                        </div>
                                        {msg.ip_address && (
                                            <div>
                                                <div className="font-mono text-[10px] uppercase tracking-widest text-verbena-muted mb-1">
                                                    IP Address
                                                </div>
                                                <div className="text-xs text-verbena-muted font-mono">
                                                    {msg.ip_address}
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex flex-wrap gap-2 pt-4 border-t border-verbena-border">
                                        <a
                                            href={`mailto:${msg.email}?subject=Re: Your inquiry to Verbena`}
                                            className="inline-flex items-center gap-1.5 bg-verbena-gold text-verbena-dark px-4 py-2 rounded text-xs font-medium hover:bg-verbena-gold-dark transition"
                                        >
                                            <Mail size={14} />
                                            Reply via Email
                                        </a>
                                        {!msg.is_replied && (
                                            <button
                                                onClick={() => handleMarkReplied(msg.id)}
                                                disabled={processing === msg.id}
                                                className="inline-flex items-center gap-1.5 bg-green-600 text-white px-4 py-2 rounded text-xs font-medium hover:bg-green-700 transition disabled:opacity-50"
                                            >
                                                <CheckCircle size={14} />
                                                Mark as Replied
                                            </button>
                                        )}
                                        <button
                                            onClick={() => handleDelete(msg.id)}
                                            disabled={processing === msg.id}
                                            className="inline-flex items-center gap-1.5 border border-red-300 text-red-600 px-4 py-2 rounded text-xs font-medium hover:bg-red-50 transition disabled:opacity-50 ml-auto"
                                        >
                                            <Trash2 size={14} />
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            ) : (
                <div className="bg-white border border-verbena-border rounded-lg p-12 text-center">
                    <Mail size={40} className="text-verbena-muted mx-auto mb-4" strokeWidth={1.5} />
                    <div className="font-serif text-xl text-verbena-text mb-2">
                        No messages found
                    </div>
                    <p className="text-sm text-verbena-muted">
                        {filter === 'unread' ? 'All messages have been read.' :
                         filter === 'unreplied' ? 'All messages have been replied to.' :
                         'Contact form submissions will appear here.'}
                    </p>
                </div>
            )}
        </AdminLayout>
    );
}