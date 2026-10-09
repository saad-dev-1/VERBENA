import AppLayout from '@/Layouts/AppLayout';
import { Head } from '@inertiajs/react';
import { useState } from 'react';

interface Stats {
    total_content: number;
    published_content: number;
    total_words: number;
    monthly_growth: number;
}

interface MonthlyData {
    month: string;
    count: number;
}

interface Breakdown {
    blog: number;
    social: number;
    email: number;
}

interface Props {
    stats: Stats | null;
    monthlyData: MonthlyData[];
    contentBreakdown: Breakdown;
}

export default function Reports({ stats, monthlyData, contentBreakdown }: Props) {
    const [period, setPeriod] = useState('month');

    if (!stats) {
        return (
            <AppLayout header={<h1 className="font-serif text-xl sm:text-2xl text-verbena-text">Reports</h1>}>
                <Head title="Reports — Verbena" />
                <div className="bg-verbena-surface border border-verbena-border rounded-lg p-8 md:p-12 text-center">
                    <div className="font-serif text-2xl md:text-3xl text-verbena-text mb-3">
                        No data yet.
                    </div>
                    <p className="text-sm md:text-base text-verbena-muted">
                        Start by requesting content to see reports here.
                    </p>
                </div>
            </AppLayout>
        );
    }

    const maxCount = Math.max(...monthlyData.map((d) => d.count), 1);
    const totalContent = contentBreakdown.blog + contentBreakdown.social + contentBreakdown.email;

    const statCards = [
        {
            label: 'Total Content',
            value: stats.total_content.toString(),
            change: `${stats.published_content} published`,
            trend: 'up',
        },
        {
            label: 'Published',
            value: stats.published_content.toString(),
            change: totalContent > 0
                ? `${Math.round((stats.published_content / totalContent) * 100)}% approval`
                : '—',
            trend: 'up',
        },
        {
            label: 'Total Words',
            value: stats.total_words.toLocaleString(),
            change: 'Across all content',
            trend: 'up',
        },
        {
            label: 'Monthly Growth',
            value: (stats.monthly_growth >= 0 ? '+' : '') + stats.monthly_growth,
            change: 'vs 3 months ago',
            trend: stats.monthly_growth >= 0 ? 'up' : 'down',
        },
    ];

    return (
        <AppLayout header={<h1 className="font-serif text-xl sm:text-2xl text-verbena-text">Reports</h1>}>
            <Head title="Reports — Verbena" />

            {/* Header */}
            <div className="mb-6 md:mb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                <div>
                    <div className="font-mono text-xs uppercase tracking-widest text-verbena-gold mb-2">
                        Performance
                    </div>
                    <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl text-verbena-text mb-2">
                        Your content is working.
                    </h2>
                    <p className="text-sm md:text-base text-verbena-muted">
                        Real numbers from your account.
                    </p>
                </div>
                <div className="flex gap-2">
                    {['week', 'month', 'quarter'].map((p) => (
                        <button
                            key={p}
                            onClick={() => setPeriod(p)}
                            className={`px-3 md:px-4 py-2 rounded text-xs md:text-sm capitalize transition ${
                                period === p
                                    ? 'bg-verbena-dark text-verbena-cream'
                                    : 'bg-verbena-surface border border-verbena-border text-verbena-muted hover:border-verbena-text'
                            }`}
                        >
                            {p}
                        </button>
                    ))}
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6 md:mb-8">
                {statCards.map((stat, i) => (
                    <div key={i} className="bg-verbena-surface border border-verbena-border rounded-lg p-4 md:p-6">
                        <div className="font-mono text-[10px] md:text-xs uppercase tracking-widest text-verbena-muted mb-2 md:mb-3">
                            {stat.label}
                        </div>
                        <div className="font-serif text-2xl sm:text-3xl md:text-4xl text-verbena-text mb-1 md:mb-2">
                            {stat.value}
                        </div>
                        <div className={`text-[10px] md:text-xs ${
                            stat.trend === 'up' ? 'text-green-600' :
                            stat.trend === 'down' ? 'text-red-600' :
                            'text-verbena-muted'
                        }`}>
                            {stat.change}
                        </div>
                    </div>
                ))}
            </div>

            {/* Chart + Content Mix */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6 mb-6 md:mb-8">
                <div className="lg:col-span-2 bg-verbena-surface border border-verbena-border rounded-lg p-5 md:p-8">
                    <div className="flex items-center justify-between mb-6 md:mb-8">
                        <h3 className="font-serif text-lg md:text-2xl text-verbena-text">
                            Content Delivered
                        </h3>
                        <div className="font-mono text-xs text-verbena-gold">Last 4 months</div>
                    </div>
                    <div className="flex items-end justify-between gap-2 md:gap-4 h-40 md:h-64">
                        {monthlyData.map((d, i) => (
                            <div key={i} className="flex-1 flex flex-col items-center gap-2 md:gap-3">
                                <div className="text-xs text-verbena-muted">{d.count}</div>
                                <div
                                    className="w-full bg-verbena-gold rounded-t transition-all hover:bg-verbena-gold-dark"
                                    style={{ height: `${Math.max((d.count / maxCount) * 100, 5)}%` }}
                                />
                                <div className="font-mono text-[10px] md:text-xs uppercase tracking-widest text-verbena-muted">
                                    {d.month}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-verbena-surface border border-verbena-border rounded-lg p-5 md:p-6">
                    <h3 className="font-serif text-lg md:text-2xl text-verbena-text mb-5 md:mb-6">
                        Content Mix
                    </h3>
                    <div className="space-y-4 md:space-y-5">
                        {[
                            { label: 'Blog Posts', count: contentBreakdown.blog, total: totalContent },
                            { label: 'Social Posts', count: contentBreakdown.social, total: totalContent },
                            { label: 'Emails', count: contentBreakdown.email, total: totalContent },
                        ].map((item, i) => {
                            const pct = item.total > 0 ? Math.round((item.count / item.total) * 100) : 0;
                            return (
                                <div key={i}>
                                    <div className="flex justify-between text-xs md:text-sm mb-2">
                                        <span className="text-verbena-text">{item.label}</span>
                                        <span className="text-verbena-muted">{item.count} ({pct}%)</span>
                                    </div>
                                    <div className="h-2 bg-verbena-border rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-verbena-gold rounded-full transition-all"
                                            style={{ width: `${pct}%` }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* SEO Coming Soon */}
            <div className="bg-verbena-surface border border-verbena-border rounded-lg mb-6 md:mb-8 p-6 md:p-10 text-center">
                <div className="inline-block w-12 h-12 rounded-full bg-verbena-cream border border-verbena-border flex items-center justify-center mb-4">
                    <span className="text-verbena-gold text-xl">◊</span>
                </div>
                <h3 className="font-serif text-xl md:text-2xl text-verbena-text mb-3">
                    SEO Tracking — Coming Soon
                </h3>
                <p className="text-sm md:text-base text-verbena-muted max-w-md mx-auto mb-4">
                    We're integrating Google Search Console and keyword tracking into your dashboard. Real rankings, updated daily.
                </p>
                <div className="inline-block bg-verbena-cream border border-verbena-border rounded-full px-4 py-1.5">
                    <span className="font-mono text-xs uppercase tracking-widest text-verbena-gold">
                        Launching Q1 2027
                    </span>
                </div>
            </div>

            {/* Download CTA */}
            <div className="bg-verbena-dark text-verbena-cream rounded-lg p-5 md:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <div className="font-mono text-xs uppercase tracking-widest text-verbena-gold mb-2">
                        Monthly Report
                    </div>
                    <div className="font-serif text-lg md:text-2xl">
                        {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })} Performance Report
                    </div>
                </div>
                <button
                    onClick={() => window.print()}
                    className="bg-verbena-gold text-verbena-dark px-6 py-3 rounded hover:bg-verbena-gold-dark transition whitespace-nowrap text-sm md:text-base"
                >
                    Download PDF
                </button>
            </div>
        </AppLayout>
    );
}