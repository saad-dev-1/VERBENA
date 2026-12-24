import { Link } from '@inertiajs/react';
import Logo from '@/Components/BrandMark';
import { PropsWithChildren, ReactNode, useEffect, useState } from 'react';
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
import DemoBanner from '@/Components/DemoBanner';
import TrialBanner from '@/Components/TrialBanner';
import ImpersonationBanner from '@/Components/ImpersonationBanner';
import { usePermissions } from '@/hooks/usePermissions';

interface Props extends PropsWithChildren {
    header?: ReactNode;
}

export default function AppLayout({ header, children }: Props) {
    const { user, permissions } = usePermissions();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const check = () => setIsMobile(window.innerWidth < 768);
        check();
        window.addEventListener('resize', check);
        return () => window.removeEventListener('resize', check);
    }, []);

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

    const currentPath =
        typeof window !== 'undefined' ? window.location.pathname : '';

    return (
        <>
            <ToastContainer />
            <FlashHandler />
            <DemoBanner />
            <TrialBanner />
            <ImpersonationBanner />

            <div className="min-h-screen bg-verbena-bg flex w-full">
                {/* Sidebar */}
                <aside
                    style={{
                        position: isMobile ? 'fixed' : 'relative',
                        top: 0,
                        bottom: 0,
                        left: 0,
                        width: '16rem',
                        maxWidth: isMobile ? '85vw' : 'none',
                        transform: isMobile
                            ? sidebarOpen
                                ? 'translateX(0)'
                                : 'translateX(-100%)'
                            : 'translateX(0)',
                        transition: 'transform 300ms ease-in-out',
                    }}
                    className="z-40 bg-dark-premium text-verbena-cream flex flex-col shrink-0"
                >
                    {/* Logo */}
                   <div className="p-5 sm:p-6 border-b border-verbena-cream/10 shrink-0 flex items-start justify-between gap-2">
    <div className="min-w-0">
        <Link
            href="/"
            onClick={() => setSidebarOpen(false)}
            aria-label="Verbena home"
            className="inline-block hover:text-verbena-gold transition-colors duration-300"
        >
            <Logo tone="dark" />
        </Link>
        <div className="font-mono text-xs text-verbena-gold uppercase tracking-widest mt-1">
            Client Portal
        </div>
    </div>
    {isMobile && (
        <button
            onClick={() => setSidebarOpen(false)}
            className="md:hidden text-verbena-cream/60 hover:text-verbena-gold w-9 h-9 flex items-center justify-center shrink-0 -mt-1 -mr-2 rounded hover:bg-verbena-cream/10"
            aria-label="Close menu"
        >
            <X size={20} />
        </button>
    )}
</div>

                    {/* Nav */}
                   <nav className="flex-1 overflow-y-auto p-3 sm:p-4 flex flex-col gap-1 min-h-0">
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
                className={`w-full flex items-center gap-3 px-4 py-3 md:py-2.5 rounded-md transition-all duration-200 ${
                    isActive
                        ? 'bg-gradient-to-r from-verbena-gold/15 to-transparent text-verbena-gold border-l-2 border-verbena-gold'
                        : 'text-verbena-cream/60 hover:text-verbena-cream hover:bg-verbena-cream/5'
                }`}
            >
                <Icon
                    size={18}
                    strokeWidth={1.75}
                    className={`shrink-0 ${isActive ? 'text-verbena-gold' : ''}`}
                />
                <span className="text-sm truncate">{item.name}</span>
            </Link>
        );
    })}
</nav>
                    {/* Bottom */}
                    <div className="shrink-0 p-3 sm:p-4 border-t border-verbena-cream/10">
                        <div className="flex items-center gap-3 mb-3 min-w-0">
                            <div className="w-10 h-10 rounded-full bg-verbena-gold text-verbena-dark flex items-center justify-center font-serif text-lg shrink-0">
                                {user?.name?.[0]?.toUpperCase() || 'U'}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="text-sm truncate">
                                    {user?.name}
                                </div>
                                <div className="text-xs text-verbena-cream/50 truncate">
                                    {user?.email}
                                </div>
                            </div>
                        </div>
                        <Link
                            href="/logout"
                            method="post"
                            as="button"
                            className="w-full flex items-center gap-2 text-xs text-verbena-cream/50 hover:text-verbena-gold transition-colors duration-300 py-2"
                        >
                            <LogOut size={14} strokeWidth={1.75} />
                            Logout
                        </Link>
                    </div>
                </aside>

                {/* Overlay */}
                {isMobile && sidebarOpen && (
                    <div
                        className="fixed inset-0 bg-black/50 z-30"
                        onClick={() => setSidebarOpen(false)}
                        aria-hidden="true"
                    />
                )}

                {/* Main */}
                <div className="flex-1 flex flex-col min-w-0 w-full">
                    <header className="bg-verbena-surface/80 backdrop-blur-xl border-b border-verbena-border px-3 sm:px-4 md:px-6 py-3 md:py-4 flex items-center justify-between sticky top-0 z-30 gap-2">
                        <button
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            className="md:hidden text-verbena-text w-10 h-10 flex items-center justify-center rounded-md hover:bg-verbena-cream transition-colors duration-200 shrink-0"
                            aria-label="Toggle menu"
                        >
                            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
                        </button>
                        <div className="flex-1 min-w-0 ml-2 md:ml-0 truncate">
                            {header}
                        </div>
                        {permissions.canCreateContent && (
                            <Link
                                href="/content/create"
                                className="btn-premium inline-flex items-center gap-1.5 bg-verbena-gold text-verbena-dark px-3 md:px-4 py-2 rounded-md text-xs md:text-sm font-medium hover:bg-verbena-gold-dark transition-all shrink-0"
                            >
                                <Plus size={16} strokeWidth={2.5} />
                                <span className="hidden sm:inline">New Content</span>
                                <span className="sm:hidden">New</span>
                            </Link>
                        )}
                    </header>

                    <main className="flex-1 p-3 sm:p-4 md:p-6 lg:p-8">
                        {children}
                    </main>
                </div>
            </div>
        </>
    );
}