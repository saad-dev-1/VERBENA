import AppLayout from '@/Layouts/AppLayout';
import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import { usePermissions } from '@/hooks/usePermissions';

interface ContentItem {
    id: number;
    title: string;
    type: string;
    status: string;
    word_count: number;
    created_at: string;
}

interface Props {
    contentItems: ContentItem[];
}

export default function Content({ contentItems }: Props) {
    const [filter, setFilter] = useState('all');
    const { permissions } = usePermissions();

    const statusColors: Record<string, string> = {
        published: 'text-green-600 bg-green-50',
        review: 'text-amber-600 bg-amber-50',
        approved: 'text-blue-600 bg-blue-50',
        draft: 'text-verbena-muted bg-verbena-cream',
    };

    const statusLabels: Record<string, string> = {
        published: 'Published',
        review: 'In Review',
        approved: 'Approved',
        draft: 'Draft',
    };

    const typeLabels: Record<string, string> = {
        blog: 'Blog Post',
        social: 'Social Post',
        email: 'Email',
    };

    const filters = [
        { key: 'all', label: 'All' },
        { key: 'blog', label: 'Blogs' },
        { key: 'social', label: 'Social' },
        { key: 'email', label: 'Emails' },
    ];

    const filtered = filter === 'all' ? contentItems : contentItems.filter((c) => c.type === filter);

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        const now = new Date();
        const diffHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
        if (diffHours < 1) return 'Just now';
        if (diffHours < 24) return `${diffHours} hours ago`;
        const diffDays = Math.floor(diffHours / 24);
        if (diffDays === 1) return '1 day ago';
        if (diffDays < 7) return `${diffDays} days ago`;
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    const pendingCount = contentItems.filter((c) => c.status === 'review').length;

    return (
        <AppLayout header={<h1 className="font-serif text-xl sm:text-2xl text-verbena-text">Content Library</h1>}>
            <Head title="Content — Verbena" />

            {/* Header */}
            <div className="mb-6 md:mb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                <div>
                    <div className="font-mono text-xs uppercase tracking-widest text-verbena-gold mb-2">
                        Content Library
                    </div>
                    <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl text-verbena-text mb-2">
                        All your content.
                    </h2>
                    <p className="text-sm md:text-base text-verbena-muted">
                        {contentItems.length} items
                        {pendingCount > 0 && ` · ${pendingCount} pending your review`}
                    </p>
                </div>
                {permissions.canCreateContent && (
                    <Link
                        href="/content/create"
                        className="inline-flex items-center justify-center gap-1.5 bg-verbena-gold text-verbena-dark px-5 md:px-6 py-2.5 md:py-3 rounded hover:bg-verbena-gold-dark transition text-xs md:text-sm text-center"
                    >
                        + Request New Content
                    </Link>
                )}
            </div>

            {/* Filters */}
            <div className="flex flex-nowrap overflow-x-auto scrollbar-hide gap-1 sm:gap-2 mb-5 pb-1 pr-2 pb-1 md:mb-6 pr-2 pb-1">
                {filters.map((f) => (
                    <button
                        key={f.key}
                        onClick={() => setFilter(f.key)}
                        className={`px-3 md:px-4 py-2 rounded text-xs md:text-sm transition ${
                            filter === f.key
                                ? 'bg-verbena-dark text-verbena-cream'
                                : 'bg-verbena-surface border border-verbena-border text-verbena-muted hover:border-verbena-text'
                        }`}
                    >
                        {f.label}
                    </button>
                ))}
            </div>

            {/* Content List */}
            {filtered.length > 0 ? (
                <div className="bg-verbena-surface border border-verbena-border rounded-lg overflow-hidden">
                    <div className="divide-y divide-verbena-border">
                        {filtered.map((item) => (
                            <Link
                                key={item.id}
                                href={`/content/${item.id}`}
                                className="block p-4 md:p-6 hover:bg-verbena-cream/50 transition"
                            >
                                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4">
                                    <div className="flex-1 min-w-0">
                                        <div className="font-medium text-verbena-text mb-2 text-sm md:text-base lg:text-lg">
                                            {item.title}
                                        </div>
                                        <div className="flex items-center flex-wrap gap-2 md:gap-3 text-xs">
                                            <span className="font-mono uppercase tracking-widest text-verbena-gold">
                                                {typeLabels[item.type] || item.type}
                                            </span>
                                            <span className="text-verbena-muted">·</span>
                                            <span className="text-verbena-muted">{item.word_count} words</span>
                                            <span className="text-verbena-muted">·</span>
                                            <span className="text-verbena-muted">{formatDate(item.created_at)}</span>
                                        </div>
                                    </div>
                                    <span className={`self-start text-xs px-3 py-1 rounded font-medium whitespace-nowrap ${statusColors[item.status] || statusColors['draft']}`}>
                                        {statusLabels[item.status] || item.status}
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="bg-verbena-surface border border-verbena-border rounded-lg p-8 md:p-16 text-center">
                    <div className="font-serif text-2xl md:text-3xl text-verbena-text mb-3">
                        No content yet.
                    </div>
                    <p className="text-sm md:text-base text-verbena-muted mb-6">
                        {filter === 'all'
                            ? (permissions.canCreateContent
                                ? 'Request your first content piece to get started.'
                                : 'Your team has not added any content yet.')
                            : `No ${filter} content found.`}
                    </p>
                    {permissions.canCreateContent && (
                        <Link
                            href="/content/create"
                            className="inline-block bg-verbena-gold text-verbena-dark px-5 md:px-6 py-2.5 md:py-3 rounded hover:bg-verbena-gold-dark transition text-xs md:text-sm"
                        >
                            + Request Content
                        </Link>
                    )}
                </div>
            )}
        </AppLayout>
    );
}