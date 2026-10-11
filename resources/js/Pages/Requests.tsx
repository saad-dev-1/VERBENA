import AppLayout from '@/Layouts/AppLayout';
import { Head, Link } from '@inertiajs/react';

interface ContentRequest {
    id: number;
    type: string;
    title: string;
    topic: string;
    keywords: string | null;
    notes: string | null;
    priority: string;
    status: string;
    created_at: string;
}

interface Props {
    requests: ContentRequest[];
}

export default function Requests({ requests }: Props) {
    const statusColors: Record<string, string> = {
        'pending': 'text-amber-600 bg-amber-50',
        'in_progress': 'text-blue-600 bg-blue-50',
        'completed': 'text-green-600 bg-green-50',
        'failed': 'text-red-600 bg-red-50',
    };

    const statusLabels: Record<string, string> = {
        'pending': 'Pending',
        'in_progress': 'In Progress',
        'completed': 'Completed',
        'failed': 'Failed',
    };

    const priorityColors: Record<string, string> = {
        'low': 'text-verbena-muted bg-verbena-cream',
        'normal': 'text-verbena-text bg-verbena-border/50',
        'high': 'text-red-600 bg-red-50',
    };

    const typeLabels: Record<string, string> = {
        'blog': 'Blog Post',
        'social': 'Social Post',
        'email': 'Email',
    };

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        const now = new Date();
        const diffHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
        if (diffHours < 1) return 'Just now';
        if (diffHours < 24) return `${diffHours} hours ago`;
        const diffDays = Math.floor(diffHours / 24);
        if (diffDays === 1) return '1 day ago';
        if (diffDays < 7) return `${diffDays} days ago`;
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    const pendingCount = requests.filter((r) => r.status === 'pending').length;
    const inProgressCount = requests.filter((r) => r.status === 'in_progress').length;

    return (
        <AppLayout header={<h1 className="font-serif text-xl sm:text-2xl text-verbena-text">Content Requests</h1>}>
            <Head title="Requests — Verbena" />

            <div className="mb-6 md:mb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                <div>
                    <div className="font-mono text-xs uppercase tracking-widest text-verbena-gold mb-2">
                        Requests
                    </div>
                    <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl text-verbena-text mb-2">
                        Your content requests.
                    </h2>
                    <p className="text-sm md:text-base text-verbena-muted">
                        {requests.length} total
                        {pendingCount > 0 && ` · ${pendingCount} pending`}
                        {inProgressCount > 0 && ` · ${inProgressCount} in progress`}
                    </p>
                </div>
                <Link
                    href="/content/create"
                    className="inline-flex items-center justify-center gap-1.5 bg-verbena-gold text-verbena-dark px-5 md:px-6 py-2.5 md:py-3 rounded hover:bg-verbena-gold-dark transition text-xs md:text-sm text-center"
                >
                    + New Request
                </Link>
            </div>

            {requests.length > 0 ? (
                <div className="bg-verbena-surface border border-verbena-border rounded-lg overflow-hidden">
                    <div className="divide-y divide-verbena-border">
                        {requests.map((req) => (
                            <Link
                                key={req.id}
                                href={`/requests/${req.id}`}
                                className="block p-4 md:p-6 hover:bg-verbena-cream/30 transition"
                            >
                                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4 mb-3">
                                    <div className="flex-1 min-w-0">
                                        <div className="font-medium text-verbena-text mb-2 text-sm md:text-base lg:text-lg">
                                            {req.title}
                                        </div>
                                        <div className="flex items-center flex-wrap gap-2 md:gap-3 text-xs">
                                            <span className="font-mono uppercase tracking-widest text-verbena-gold">
                                                {typeLabels[req.type] || req.type}
                                            </span>
                                            <span className="text-verbena-muted">·</span>
                                            <span className="text-verbena-muted">{formatDate(req.created_at)}</span>
                                        </div>
                                    </div>
                                    <div className="flex sm:flex-col items-start sm:items-end gap-2">
                                        <span className={`text-xs px-3 py-1 rounded font-medium whitespace-nowrap ${statusColors[req.status] || statusColors['pending']}`}>
                                            {statusLabels[req.status] || req.status}
                                        </span>
                                        <span className={`text-xs px-2 py-0.5 rounded font-medium capitalize ${priorityColors[req.priority] || priorityColors['normal']}`}>
                                            {req.priority}
                                        </span>
                                    </div>
                                </div>

                                {req.topic && (
                                    <div className="mb-3">
                                        <div className="font-mono text-xs uppercase tracking-widest text-verbena-muted mb-1">
                                            Topic
                                        </div>
                                        <p className="text-xs md:text-sm text-verbena-text line-clamp-2">{req.topic}</p>
                                    </div>
                                )}

                                {req.keywords && (
                                    <div>
                                        <div className="font-mono text-xs uppercase tracking-widest text-verbena-muted mb-1">
                                            Keywords
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            {req.keywords.split(',').map((kw, i) => (
                                                <span key={i} className="text-xs px-2 py-1 bg-verbena-cream text-verbena-text rounded">
                                                    {kw.trim()}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </Link>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="bg-verbena-surface border border-verbena-border rounded-lg p-8 md:p-16 text-center">
                    <div className="font-serif text-2xl md:text-3xl text-verbena-text mb-3">
                        No requests yet.
                    </div>
                    <p className="text-sm md:text-base text-verbena-muted mb-6">
                        Your content requests will appear here.
                    </p>
                    <Link
                        href="/content/create"
                        className="inline-block bg-verbena-gold text-verbena-dark px-5 md:px-6 py-2.5 md:py-3 rounded hover:bg-verbena-gold-dark transition text-xs md:text-sm"
                    >
                        + Request Your First Content
                    </Link>
                </div>
            )}
        </AppLayout>
    );
}