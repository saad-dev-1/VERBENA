import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link } from '@inertiajs/react';
import { BarChart3, ExternalLink } from 'lucide-react';
import { TrendingUp, TrendingDown, Users, FileText, DollarSign, AlertCircle, Download, LifeBuoy, Mail } from 'lucide-react';

interface Stats {
    total_clients: number;
    active_clients: number;
    suspended_clients: number;
    mrr: number;
    arr: number;
    churn_rate: number;
    total_content: number;
    published_content: number;
    pending_content: number;
    total_revenue: number;
    unpaid_revenue: number;
    unread_messages: number;
    open_tickets: number;
}

interface MonthData {
    month: string;
    revenue?: number;
    clients?: number;
}

interface TopClient {
    id: number;
    company_name: string;
    user_email: string | null;
    plan: string | null;
    monthly_price: number;
    total_paid: number;
    content_count: number;
}

interface Props {
    stats: Stats;
    revenueByMonth: MonthData[];
    clientsByMonth: MonthData[];
    topClients: TopClient[];
    recentClients: any[];
    recentContent: any[];
    recentInvoices: any[];
}

export default function AdminDashboard({
    stats,
    revenueByMonth,
    clientsByMonth,
    topClients,
    recentClients,
    recentContent,
    recentInvoices,
}: Props) {
    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        const diffH = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60));
        if (diffH < 1) return 'Just now';
        if (diffH < 24) return `${diffH}h ago`;
        const diffD = Math.floor(diffH / 24);
        if (diffD === 1) return '1 day ago';
        return `${diffD}d ago`;
    };

    const primaryStats = [
        {
            label: 'MRR',
            value: `$${stats.mrr.toLocaleString()}`,
            subtext: `${stats.active_clients} active subscriptions`,
            icon: DollarSign,
            color: 'text-green-600',
            bg: 'bg-green-50',
        },
        {
            label: 'ARR',
            value: `$${stats.arr.toLocaleString()}`,
            subtext: 'Annual run rate',
            icon: TrendingUp,
            color: 'text-blue-600',
            bg: 'bg-blue-50',
        },
        {
            label: 'Total Revenue',
            value: `$${stats.total_revenue.toLocaleString()}`,
            subtext: stats.unpaid_revenue > 0 ? `$${stats.unpaid_revenue} unpaid` : 'All invoices paid',
            icon: DollarSign,
            color: 'text-red-600',
            bg: 'bg-red-600/10',
        },
        {
            label: 'Churn Rate',
            value: `${stats.churn_rate}%`,
            subtext: 'Cancelled / total subscriptions',
            icon: stats.churn_rate > 10 ? TrendingDown : TrendingUp,
            color: stats.churn_rate > 10 ? 'text-red-600' : 'text-green-600',
            bg: stats.churn_rate > 10 ? 'bg-red-50' : 'bg-green-50',
        },
    ];

    const secondaryStats = [
        { label: 'Total Clients', value: stats.total_clients, subtext: `${stats.active_clients} active` },
        { label: 'Total Content', value: stats.total_content, subtext: `${stats.published_content} published` },
        { label: 'Open Tickets', value: stats.open_tickets, subtext: 'Need attention' },
        { label: 'Unread Messages', value: stats.unread_messages, subtext: 'Contact inquiries' },
    ];

    const maxRevenue = Math.max(...revenueByMonth.map((m) => m.revenue || 0), 1);

    return (
        <AdminLayout header={<h1 className="font-serif text-base sm:text-xl md:text-2xl text-gray-900 truncate">Admin Dashboard</h1>}>
            <Head title="Admin Dashboard — Verbena" />

            {/* Header buttons */}
            <div className="flex flex-nowrap overflow-x-auto scrollbar-hide gap-1 sm:gap-2 mb-5 pb-1 pr-2 pb-1 sm:mb-6">
                <a
                    href="https://analytics.google.com/analytics/web/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-white border border-gray-200 text-gray-800 px-3 sm:px-5 py-2.5 rounded-md hover:border-gray-400 transition text-xs sm:text-sm font-medium shrink-0"
                >
                    <BarChart3 size={16} />
                    Google Analytics
                    <ExternalLink size={12} />
                </a>
                <a
                    href="/admin/clients/report"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-gray-900 text-white px-3 sm:px-5 py-2.5 rounded-md hover:bg-gray-800 transition text-xs sm:text-sm font-medium"
                >
                    <FileText size={16} />
                    PDF Report
                </a>
                <a
                    href="/admin/clients/export"
                    className="inline-flex items-center gap-2 border border-gray-200 text-gray-900 px-3 sm:px-5 py-2.5 rounded-md hover:border-gray-400 transition text-xs sm:text-sm font-medium"
                >
                    <Download size={16} />
                    CSV
                </a>
            </div>

            {/* Primary Stats — FIXED: Better mobile layout */}
            <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-5 sm:mb-6 md:mb-8">
                {primaryStats.map((stat, i) => {
                    const Icon = stat.icon;
                    return (
                        <div key={i} className="bg-white border border-gray-200 rounded-lg p-4 sm:p-5 md:p-6 min-w-0">
                            <div className="flex items-start justify-between gap-2 mb-2 sm:mb-3 min-w-0">
                                <div className="font-mono text-[10px] md:text-xs uppercase tracking-wider sm:tracking-widest text-gray-500 truncate">
                                    {stat.label}
                                </div>
                                <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-md flex items-center justify-center shrink-0 ${stat.bg} ${stat.color}`}>
                                    <Icon size={14} strokeWidth={2} />
                                </div>
                            </div>
                            <div className="font-serif text-xl xs:text-2xl sm:text-3xl md:text-4xl text-gray-900 mb-1 break-words">
                                {stat.value}
                            </div>
                            <div className="text-[10px] sm:text-xs text-gray-500 leading-snug">{stat.subtext}</div>
                        </div>
                    );
                })}
            </div>

            {/* Secondary Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-5 sm:mb-6 md:mb-8">
                {secondaryStats.map((stat, i) => (
                    <div key={i} className="bg-white border border-gray-200 rounded-lg p-3 sm:p-4 md:p-5 min-w-0">
                        <div className="font-mono text-[10px] md:text-xs uppercase tracking-wider sm:tracking-widest text-gray-500 mb-2 truncate">
                            {stat.label}
                        </div>
                        <div className="font-serif text-xl sm:text-2xl md:text-3xl text-gray-900 mb-1 break-words">
                            {stat.value}
                        </div>
                        <div className="text-[10px] sm:text-xs text-gray-500 leading-snug">{stat.subtext}</div>
                    </div>
                ))}
            </div>

            {/* Revenue Chart */}
            <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-5 md:p-8 mb-5 sm:mb-6 md:mb-8">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5 sm:mb-6 md:mb-8">
                    <div className="min-w-0">
                        <h3 className="font-serif text-lg sm:text-xl md:text-2xl text-gray-900 mb-1">
                            Revenue Growth
                        </h3>
                        <p className="text-xs md:text-sm text-gray-500">Last 6 months</p>
                    </div>
                    <div className="sm:text-right shrink-0">
                        <div className="font-serif text-xl sm:text-2xl md:text-3xl text-gray-900 break-words">
                            ${stats.total_revenue.toLocaleString()}
                        </div>
                        <div className="font-mono text-xs text-green-600 uppercase tracking-wider">
                            Total
                        </div>
                    </div>
                </div>

                <div className="flex justify-between gap-1.5 sm:gap-2 md:gap-4 h-40 sm:h-48 md:h-56">
                    {revenueByMonth.map((data, i) => {
                        const revenue = data.revenue || 0;
                        const heightPct = maxRevenue > 0 ? Math.max((revenue / maxRevenue) * 100, 3) : 3;
                        return (
                            <div key={i} className="flex-1 h-full flex flex-col items-center gap-1.5 sm:gap-2 md:gap-3 min-w-0">
                                <div className="flex-1 w-full flex flex-col justify-end items-center gap-1.5 sm:gap-2">
                                    <div className="text-[9px] sm:text-xs text-gray-500 font-mono truncate max-w-full">
                                        ${revenue.toLocaleString()}
                                    </div>
                                    <div
                                        className="w-full max-w-[64px] bg-gradient-to-t from-verbena-gold-dark to-verbena-gold rounded-t transition-all duration-500 hover:opacity-80"
                                        style={{ height: `${heightPct * 0.85}%` }}
                                    />
                                </div>
                                <div className="font-mono text-[9px] sm:text-[10px] md:text-xs uppercase tracking-wider sm:tracking-widest text-gray-500">
                                    {data.month}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Two Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6 mb-5 sm:mb-6 md:mb-8">
                {/* Top Clients */}
                <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                    <div className="p-4 md:p-6 border-b border-gray-200 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                            <h3 className="font-serif text-base sm:text-lg md:text-xl text-gray-900 truncate">Top Clients</h3>
                            <p className="text-[10px] sm:text-xs text-gray-500">By lifetime revenue</p>
                        </div>
                        <Link href="/admin/clients" className="text-xs md:text-sm text-red-600 hover:text-red-700 transition shrink-0 p-2 -m-2">
                            View all →
                        </Link>
                    </div>
                    <div className="divide-y divide-verbena-border">
                        {topClients.length > 0 ? topClients.map((client) => (
                            <div key={client.id} className="p-3 sm:p-4 md:p-5 hover:bg-gray-50 transition">
                                <div className="flex items-center justify-between gap-2 sm:gap-3 min-w-0">
                                    <div className="flex-1 min-w-0">
                                        <div className="font-medium text-gray-900 text-sm md:text-base truncate">
                                            {client.company_name}
                                        </div>
                                        <div className="text-[10px] sm:text-xs text-gray-500 truncate">
                                            {client.user_email}
                                        </div>
                                    </div>
                                    <div className="text-right shrink-0">
                                        <div className="font-serif text-sm sm:text-base md:text-lg text-gray-900">
                                            ${client.total_paid.toLocaleString()}
                                        </div>
                                        <div className="text-[10px] sm:text-xs text-gray-500 capitalize">
                                            {client.plan || '—'}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )) : (
                            <div className="p-6 text-center text-sm text-gray-500">
                                No clients yet.
                            </div>
                        )}
                    </div>
                </div>

                {/* Recent Invoices */}
                <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                    <div className="p-4 md:p-6 border-b border-gray-200 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                            <h3 className="font-serif text-base sm:text-lg md:text-xl text-gray-900 truncate">Recent Payments</h3>
                            <p className="text-[10px] sm:text-xs text-gray-500">Latest paid invoices</p>
                        </div>
                    </div>
                    <div className="divide-y divide-verbena-border">
                        {recentInvoices.length > 0 ? recentInvoices.map((inv) => (
                            <div key={inv.id} className="p-3 sm:p-4 md:p-5 hover:bg-gray-50 transition">
                                <div className="flex items-center justify-between gap-2 sm:gap-3 min-w-0">
                                    <div className="flex-1 min-w-0">
                                        <div className="font-mono text-[10px] sm:text-xs text-gray-900 truncate">
                                            {inv.invoice_number}
                                        </div>
                                        <div className="text-[10px] sm:text-xs text-gray-500 truncate">
                                            {inv.client?.company_name} · {formatDate(inv.paid_at)}
                                        </div>
                                    </div>
                                    <div className="text-right shrink-0">
                                        <div className="font-serif text-sm sm:text-base md:text-lg text-green-600">
                                            +${inv.amount.toLocaleString()}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )) : (
                            <div className="p-6 text-center text-sm text-gray-500">
                                No payments yet.
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Recent Content */}
            <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                <div className="p-4 md:p-6 border-b border-gray-200 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                        <h3 className="font-serif text-base sm:text-lg md:text-xl text-gray-900 truncate">Recent Content</h3>
                        <p className="text-[10px] sm:text-xs text-gray-500">Latest pieces across all clients</p>
                    </div>
                    <Link href="/admin/content" className="text-xs md:text-sm text-red-600 hover:text-red-700 transition shrink-0 p-2 -m-2">
                        View all →
                    </Link>
                </div>
                <div className="divide-y divide-verbena-border">
                    {recentContent.length > 0 ? recentContent.map((item) => (
                        <div key={item.id} className="p-3 sm:p-4 md:p-5 hover:bg-gray-50 transition">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 min-w-0">
                                <div className="flex-1 min-w-0">
                                    <div className="font-medium text-gray-900 text-sm md:text-base truncate">
                                        {item.title}
                                    </div>
                                    <div className="text-[10px] sm:text-xs text-gray-500 truncate">
                                        {item.client?.company_name} · {item.type} · {formatDate(item.created_at)}
                                    </div>
                                </div>
                                <span className={`text-[10px] sm:text-xs px-2 py-1 rounded font-medium whitespace-nowrap self-start ${
                                    item.status === 'published' ? 'text-green-600 bg-green-50' :
                                    item.status === 'review' ? 'text-gray-600 bg-gray-50' :
                                    item.status === 'approved' ? 'text-blue-600 bg-blue-50' :
                                    'text-gray-500 bg-gray-50'
                                }`}>
                                    {item.status}
                                </span>
                            </div>
                        </div>
                    )) : (
                        <div className="p-6 text-center text-sm text-gray-500">
                            No content yet.
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}