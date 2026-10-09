import {
    LayoutDashboard,
    FileText,
    Inbox,
    BarChart3,
    CreditCard,
    Settings,
    Search,
    Plus,
} from 'lucide-react';

export default function DashboardMockup() {
    const navItems = [
        { name: 'Dashboard', icon: LayoutDashboard, active: true },
        { name: 'Content', icon: FileText, active: false },
        { name: 'Requests', icon: Inbox, active: false },
        { name: 'Reports', icon: BarChart3, active: false },
        { name: 'Billing', icon: CreditCard, active: false },
        { name: 'Settings', icon: Settings, active: false },
    ];

    return (
        <div className="bg-verbena-bg w-full">
            <div className="flex min-h-[420px] md:min-h-[520px]">
                {/* Sidebar */}
                <div className="hidden md:flex md:w-44 bg-verbena-dark flex-col flex-shrink-0">
                    <div className="p-4 border-b border-verbena-cream/10">
                        <div className="font-serif text-lg text-verbena-cream flex items-baseline gap-1">
                            Verbena
                            <span className="w-1 h-1 rounded-full bg-verbena-gold inline-block" />
                        </div>
                        <div className="font-mono text-[8px] text-verbena-gold uppercase tracking-widest mt-0.5">
                            Client Portal
                        </div>
                    </div>
                    <nav className="p-3 space-y-0.5 flex-1">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            return (
                                <div
                                    key={item.name}
                                    className={`flex items-center gap-2 px-3 py-2 rounded text-[10px] ${
                                        item.active
                                            ? 'bg-verbena-gold/10 text-verbena-gold border-l-2 border-verbena-gold'
                                            : 'text-verbena-cream/50'
                                    }`}
                                >
                                    <Icon size={12} strokeWidth={1.75} />
                                    {item.name}
                                </div>
                            );
                        })}
                    </nav>
                    <div className="p-3 border-t border-verbena-cream/10">
                        <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-verbena-gold text-verbena-dark flex items-center justify-center text-[10px] font-serif flex-shrink-0">
                                S
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="text-[9px] text-verbena-cream truncate">Saad Ahmad</div>
                                <div className="text-[7px] text-verbena-cream/40 truncate">test@verbena.test</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main */}
                <div className="flex-1 flex flex-col min-w-0">
                    {/* Top bar */}
                    <div className="bg-white border-b border-verbena-border px-4 py-3 flex items-center justify-between gap-3">
                        <div className="font-serif text-sm text-verbena-text">Dashboard</div>
                        <div className="flex items-center gap-2">
                            <div className="hidden sm:flex h-6 w-32 bg-verbena-cream/60 rounded items-center px-2 gap-1.5 text-[8px] text-verbena-muted">
                                <Search size={9} strokeWidth={2} />
                                Search...
                            </div>
                            <div className="bg-verbena-gold text-verbena-dark text-[9px] px-2 py-1 rounded font-medium whitespace-nowrap flex items-center gap-1">
                                <Plus size={9} strokeWidth={2.5} />
                                New Content
                            </div>
                        </div>
                    </div>

                    {/* Content area */}
                    <div className="flex-1 p-3 md:p-4 bg-verbena-bg overflow-hidden">
                        {/* Welcome */}
                        <div className="mb-3">
                            <div className="font-mono text-[7px] uppercase tracking-widest text-verbena-gold mb-1">
                                Welcome back
                            </div>
                            <div className="font-serif text-sm md:text-base text-verbena-text leading-tight">
                                Here's your content overview.
                            </div>
                        </div>

                        {/* Stats grid */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-1.5 md:gap-2 mb-3">
                            {[
                                { label: 'Content Delivered', value: '4', change: 'Published' },
                                { label: 'Pending Review', value: '2', change: 'Needs approval' },
                                { label: 'Total Content', value: '8', change: 'All-time' },
                                { label: 'Words Written', value: '9.8K', change: 'Total' },
                            ].map((stat, i) => (
                                <div key={i} className="bg-white border border-verbena-border rounded p-2 md:p-2.5">
                                    <div className="font-mono text-[7px] uppercase tracking-widest text-verbena-muted mb-1 truncate">
                                        {stat.label}
                                    </div>
                                    <div className="font-serif text-base md:text-lg text-verbena-text leading-none mb-1">
                                        {stat.value}
                                    </div>
                                    <div className="text-[7px] text-green-600 truncate">{stat.change}</div>
                                </div>
                            ))}
                        </div>

                        {/* Content + Sidebar */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                            {/* Recent Content */}
                            <div className="md:col-span-2 bg-white border border-verbena-border rounded overflow-hidden">
                                <div className="px-3 py-2 border-b border-verbena-border flex items-center justify-between">
                                    <div className="font-serif text-[11px] md:text-xs text-verbena-text">
                                        Recent Content
                                    </div>
                                    <div className="text-[8px] text-verbena-gold">View all →</div>
                                </div>
                                <div className="divide-y divide-verbena-border">
                                    {[
                                        { title: 'How AI is reshaping content marketing', status: 'published' },
                                        { title: '5 SEO mistakes killing your rankings', status: 'review' },
                                        { title: 'October newsletter draft', status: 'approved' },
                                        { title: 'The future of content automation', status: 'draft' },
                                    ].map((item, i) => (
                                        <div key={i} className="px-3 py-2 flex items-center justify-between gap-2">
                                            <div className="flex-1 min-w-0">
                                                <div className="text-[9px] md:text-[10px] text-verbena-text truncate">
                                                    {item.title}
                                                </div>
                                                <div className="font-mono text-[7px] uppercase tracking-widest text-verbena-muted">
                                                    Blog Post
                                                </div>
                                            </div>
                                            <div
                                                className={`text-[7px] px-1.5 py-0.5 rounded font-medium flex-shrink-0 ${
                                                    item.status === 'published'
                                                        ? 'text-green-600 bg-green-50'
                                                        : item.status === 'review'
                                                        ? 'text-amber-600 bg-amber-50'
                                                        : item.status === 'approved'
                                                        ? 'text-blue-600 bg-blue-50'
                                                        : 'text-verbena-muted bg-verbena-cream'
                                                }`}
                                            >
                                                {item.status}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Right sidebar */}
                            <div className="space-y-2">
                                {/* Plan card */}
                                <div className="bg-verbena-dark text-verbena-cream rounded p-2.5 md:p-3">
                                    <div className="font-mono text-[7px] uppercase tracking-widest text-verbena-gold mb-1">
                                        Current Plan
                                    </div>
                                    <div className="font-serif text-sm md:text-base mb-0.5">Growth</div>
                                    <div className="text-[8px] text-verbena-cream/50 mb-2">
                                        $800/month
                                    </div>
                                    <div className="space-y-1">
                                        {['4 blogs/month', '20 social posts', '2 emails'].map((f, i) => (
                                            <div key={i} className="flex items-center gap-1.5 text-[8px]">
                                                <span className="text-verbena-gold">✓</span>
                                                <span className="text-verbena-cream/70">{f}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* This month */}
                                <div className="bg-white border border-verbena-border rounded p-2.5 md:p-3">
                                    <div className="font-mono text-[7px] uppercase tracking-widest text-verbena-muted mb-2">
                                        This Month
                                    </div>
                                    <div className="space-y-2">
                                        {[
                                            { label: 'Blog Posts', pct: 75 },
                                            { label: 'Social Posts', pct: 75 },
                                            { label: 'Emails', pct: 50 },
                                        ].map((item, i) => (
                                            <div key={i}>
                                                <div className="flex justify-between text-[8px] mb-1">
                                                    <span className="text-verbena-text">{item.label}</span>
                                                    <span className="text-verbena-muted">{item.pct}%</span>
                                                </div>
                                                <div className="h-1 bg-verbena-border rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full bg-verbena-gold rounded-full"
                                                        style={{ width: `${item.pct}%` }}
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}