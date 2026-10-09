import { Link } from '@inertiajs/react';
import { PropsWithChildren, ReactNode, useState } from 'react';
import {
    LayoutDashboard,
    FileText,
    Inbox,
    BarChart3,
    CreditCard,
    LifeBuoy,
    Settings,
    LogOut,
    Menu,
    X,
    Plus,
    Users,
    Gift,
} from 'lucide-react';
import ToastContainer from '@/Components/ToastContainer';
import FlashHandler from '@/Components/FlashHandler';
import { usePermissions } from '@/hooks/usePermissions';

interface Props extends PropsWithChildren {
    header?: ReactNode;
}

export default function AppLayout({ header, children }: Props) {
    const { user, permissions } = usePermissions();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const navItems = [
        { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
        { name: 'Content', href: '/content', icon: FileText },
        { name: 'Requests', href: '/requests', icon: Inbox },
        { name: 'Reports', href: '/reports', icon: BarChart3 },
        ...(permissions.canManageBilling
            ? [{ name: 'Billing', href: '/billing', icon: CreditCard }]
            : []),
        ...(permissions.canManageTeam
            ? [{ name: 'Team', href: '/team', icon: Users }]
            : []),
        { name: 'Referrals', href: '/referrals', icon: Gift },
        { name: 'Support', href: '/support', icon: LifeBuoy },
        { name: 'Settings', href: '/settings', icon: Settings },
    ];

    const currentPath = typeof window !== 'undefined' ? window.location.pathname : '';

    return (
        <div className="min-h-screen bg-verbena-bg flex">
            <ToastContainer />
            <FlashHandler />

            {/* Sidebar */}
            <aside
                className={`fixed md:static inset-y-0 left-0 z-40 w-64 bg-dark-premium text-verbena-cream transform transition-transform duration-300 flex flex-col ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
            >
                {/* Logo — fixed */}
                <div className="p-6 border-b border-verbena-cream/10 flex-shrink-0">
                    <Link
                        href="/"
                        className="font-serif text-2xl hover:text-verbena-gold transition-colors duration-300 inline-flex items-baseline gap-1"
                    >
                        Verbena
                        <span className="w-1.5 h-1.5 rounded-full bg-verbena-gold inline-block" />
                    </Link>
                    <div className="font-mono text-xs text-verbena-gold uppercase tracking-widest mt-1">
                        Client Portal
                    </div>
                </div>

                {/* Nav — scrollable */}
                <nav className="flex-1 overflow-y-auto p-4 space-y-1">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive =
                            currentPath === item.href ||
                            currentPath.startsWith(item.href + '/');
                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                onClick={() => setSidebarOpen(false)}
                                className={`flex items-center gap-3 px-4 py-2.5 rounded-md transition-all duration-200 group ${
                                    isActive
                                        ? 'bg-gradient-to-r from-verbena-gold/15 to-transparent text-verbena-gold border-l-2 border-verbena-gold'
                                        : 'text-verbena-cream/60 hover:text-verbena-cream hover:bg-verbena-cream/5 hover:translate-x-0.5'
                                }`}
                            >
                                <Icon
                                    size={18}
                                    strokeWidth={1.75}
                                    className={isActive ? 'text-verbena-gold' : ''}
                                />
                                <span className="text-sm">{item.name}</span>
                            </Link>
                        );
                    })}
                </nav>

                {/* Bottom — fixed */}
                <div className="flex-shrink-0 p-4 border-t border-verbena-cream/10">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-full bg-verbena-gold text-verbena-dark flex items-center justify-center font-serif text-lg flex-shrink-0">
                            {user?.name?.[0]?.toUpperCase() || 'U'}
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="text-sm truncate">{user?.name}</div>
                            <div className="text-xs text-verbena-cream/50 truncate">
                                {user?.email}
                            </div>
                        </div>
                    </div>
                    <Link
                        href="/logout"
                        method="post"
                        as="button"
                        className="w-full flex items-center gap-2 text-xs text-verbena-cream/50 hover:text-verbena-gold transition-colors duration-300 py-1"
                    >
                        <LogOut size={14} strokeWidth={1.75} />
                        Logout
                    </Link>
                </div>
            </aside>

            {/* Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-30 md:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Main */}
            <div className="flex-1 flex flex-col min-w-0">
                <header className="bg-verbena-surface/80 backdrop-blur-xl border-b border-verbena-border px-6 py-4 flex items-center justify-between sticky top-0 z-30">
                    <button
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        className="md:hidden text-verbena-text w-10 h-10 flex items-center justify-center rounded-md hover:bg-verbena-cream transition-colors duration-200"
                        aria-label="Toggle menu"
                    >
                        {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>
                    <div className="flex-1 md:ml-0 ml-4">{header}</div>
                    {permissions.canCreateContent && (
                        <Link
                            href="/content/create"
                            className="btn-premium inline-flex items-center gap-1.5 bg-verbena-gold text-verbena-dark px-4 py-2 rounded-md text-sm font-medium hover:bg-verbena-gold-dark transition-all duration-300 hover:shadow-lg hover:shadow-verbena-gold/20"
                        >
                            <Plus size={16} strokeWidth={2.5} />
                            New Content
                        </Link>
                    )}
                </header>

                <main className="flex-1 p-4 sm:p-6 md:p-8">{children}</main>
            </div>
        </div>
    );
}