import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link } from '@inertiajs/react';

interface Stats {
    total_clients: number;
    active_clients: number;
    mrr: number;
    arr: number;
    total_content: number;
    published_content: number;
    pending_content: number;
    total_revenue: number;
}

interface Props {
    stats: Stats;
    recentClients: any[];
    recentContent: any[];
}

export default function AdminDashboard({ stats, recentClients, recentContent }: Props) {
    const statCards = [
        { label: 'MRR', value: `$${stats.mrr.toLocaleString()}`, change: `${stats.active_clients} active subs`, trend: 'up' },
        { label: 'ARR', value: `$${stats.arr.toLocaleString()}`, change: 'Annual run rate', trend: 'up' },
        { label: 'Total Clients', value: stats.total_clients.toString(), change: `${stats.active_clients} active`, trend: 'up' },
        { label: 'Total Revenue', value: `$${stats.total_revenue.toLocaleString()}`, change: 'Lifetime paid', trend: 'up' },
        { label: 'Total Content', value: stats.total_content.toString(), change: `${stats.published_content} published`, trend: 'neutral' },
        { label: 'Pending Review', value: stats.pending_content.toString(), change: 'Needs attention', trend: stats.pending_content > 0 ? 'neutral' : 'up' },
    ];

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        const now = new Date();
        const diffH = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
        if (diffH < 1) return 'Just now';
        if (diffH < 24) return `${diffH}h ago`;
        const diffD = Math.floor(diffH / 24);
        if (diffD === 1) return '1 day ago';
        return `${diffD} days ago`;
    };

    return (
        <AdminLayout header={<h1 className="font-serif text-2xl text-verbena-text">Admin Dashboard</h1>}>
            <Head title="Admin Dashboard — Verbena" />

            <div className="mb-8">
                <div className="font-mono text-xs uppercase tracking-widest text-red-600 mb-2">
                    Overview
                </div>
                <h2 className="font-serif text-4xl text-verbena-text mb-2">
                    Business at a glance.
                </h2>
                <p className="text-verbena-muted">
                    Real-time stats across all clients and content.
                </p>
            </div>

            {/* Stats Grid */}
            <div className="grid md:grid-cols-3 gap-4 mb-8">
                {statCards.map((stat, i) => (
                    <div key={i} className="bg-white border border-verbena-border rounded-lg p-6 hover:border-red-300 transition">
                        <div className="font-mono text-xs uppercase tracking-widest text-verbena-muted mb-3">
                            {stat.label}
                        </div>
                        <div className="font-serif text-4xl text-verbena-text mb-2">
                            {stat.value}
                        </div>
                        <div className={`text-xs ${
                            stat.trend === 'up' ? 'text-green-600' : 'text-verbena-muted'
                        }`}>
                            {stat.change}
                        </div>
                    </div>
                ))}
            </div>

            {/* Two Column Layout */}
            <div className="grid md:grid-cols-2 gap-6">
                {/* Recent Clients */}
                <div className="bg-white border border-verbena-border rounded-lg">
                    <div className="p-6 border-b border-verbena-border flex items-center justify-between">
                        <h3 className="font-serif text-2xl text-verbena-text">Recent Clients</h3>
                        <Link href="/admin/clients" className="text-sm text-red-600 hover:text-red-700 transition">
                            View all →
                        </Link>
                    </div>
                    <div className="divide-y divide-verbena-border">
                        {recentClients.length > 0 ? recentClients.map((client) => (
                            <div key={client.id} className="p-5 hover:bg-verbena-cream/30 transition">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex-1 min-w-0">
                                        <div className="font-medium text-verbena-text mb-1 truncate">
                                            {client.company_name}
                                        </div>
                                        <div className="text-xs text-verbena-muted truncate">
                                            {client.user?.email}
                                        </div>
                                    </div>
                                    <div className="text-xs text-verbena-muted whitespace-nowrap">
                                        {formatDate(client.created_at)}
                                    </div>
                                </div>
                            </div>
                        )) : (
                            <div className="p-6 text-verbena-muted text-sm text-center">
                                No clients yet.
                            </div>
                        )}
                    </div>
                </div>

                {/* Recent Content */}
                <div className="bg-white border border-verbena-border rounded-lg">
                    <div className="p-6 border-b border-verbena-border flex items-center justify-between">
                        <h3 className="font-serif text-2xl text-verbena-text">Recent Content</h3>
                        <Link href="/admin/content" className="text-sm text-red-600 hover:text-red-700 transition">
                            View all →
                        </Link>
                    </div>
                    <div className="divide-y divide-verbena-border">
                        {recentContent.length > 0 ? recentContent.map((item) => (
                            <div key={item.id} className="p-5 hover:bg-verbena-cream/30 transition">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex-1 min-w-0">
                                        <div className="font-medium text-verbena-text mb-1 truncate">
                                            {item.title}
                                        </div>
                                        <div className="text-xs text-verbena-muted">
                                            {item.client?.company_name} · {item.type}
                                        </div>
                                    </div>
                                    <span className={`text-xs px-2 py-1 rounded font-medium whitespace-nowrap ${
                                        item.status === 'published' ? 'text-green-600 bg-green-50' :
                                        item.status === 'review' ? 'text-amber-600 bg-amber-50' :
                                        item.status === 'approved' ? 'text-blue-600 bg-blue-50' :
                                        'text-verbena-muted bg-verbena-cream'
                                    }`}>
                                        {item.status}
                                    </span>
                                </div>
                            </div>
                        )) : (
                            <div className="p-6 text-verbena-muted text-sm text-center">
                                No content yet.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}