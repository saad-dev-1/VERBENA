import { Link, usePage } from '@inertiajs/react';
import Logo from '@/Components/BrandMark';
import { PropsWithChildren, ReactNode, useEffect, useState } from 'react';
import {
    LayoutDashboard,
    Users,
    FileText,
    LifeBuoy,
    BookOpen,
    LogOut,
    Menu,
    X,
    Shield,
    MessageSquare,
    CreditCard,
    Star,
    Gift,
} from 'lucide-react';
import ToastContainer from '@/Components/ToastContainer';
import FlashHandler from '@/Components/FlashHandler';
import DemoBanner from '@/Components/DemoBanner';

interface Props extends PropsWithChildren {
    header?: ReactNode;
}

export default function AdminLayout({ header, children }: Props) {
    const { auth, impersonating } = usePage().props as any;
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const check = () => setIsMobile(window.innerWidth < 768);
        check();
        window.addEventListener('resize', check);
        return () => window.removeEventListener('resize', check);
    }, []);

    const navItems = [
        { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
        { name: 'Clients', href: '/admin/clients', icon: Users },
        { name: 'Content', href: '/admin/content', icon: FileText },
        { name: 'Tickets', href: '/admin/tickets', icon: LifeBuoy },
        { name: 'Messages', href: '/admin/messages', icon: MessageSquare },
        { name: 'Payments', href: '/admin/payment-submissions', icon: CreditCard },
        { name: 'Testimonials', href: '/admin/testimonials', icon: Star },
        { name: 'Case Studies', href: '/admin/case-studies', icon: BookOpen },
        { name: 'Referrals', href: '/admin/referrals', icon: Gift },
        { name: 'Blog', href: '/admin/blog', icon: BookOpen },
    ];

    const currentPath =
        typeof window !== 'undefined' ? window.location.pathname : '';

    return (
        <>
            <ToastContainer />
            <FlashHandler />

            <div className="min-h-screen bg-verbena-bg flex flex-col">
                <DemoBanner />
                {/* Impersonation Banner */}
                {impersonating && (
                    <div className="bg-red-500 text-white px-3 sm:px-6 py-2 text-xs sm:text-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 shrink-0 z-50">
                        <div className="flex items-center gap-2">
                            <Shield size={16} className="shrink-0" />
                            <span>You are impersonating a client account.</span>
                        </div>
                        <Link
                            href="/admin/stop-impersonating"
                            method="post"
                            as="button"
                            className="underline hover:no-underline font-medium whitespace-nowrap"
                        >
                            Return to Admin
                        </Link>
                    </div>
                )}

                <div className="flex flex-1 min-h-0 w-full">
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
                        className="z-40 bg-black text-verbena-cream flex flex-col shrink-0"
                    >
                        {/* Logo */}
                        <div className="p-5 sm:p-6 border-b border-verbena-cream/10 shrink-0 flex items-start justify-between gap-2">
    <div className="min-w-0">
        <Link
            href="/admin/dashboard"
            onClick={() => setSidebarOpen(false)}
            aria-label="Admin dashboard"
            className="inline-block hover:text-verbena-gold transition-colors duration-300"
        >
            <Logo tone="dark" />
        </Link>
        <div className="font-mono text-xs text-verbena-gold uppercase tracking-widest mt-1">
            Admin Panel
        </div>
    </div>
    {isMobile && (
        <button
            onClick={() => setSidebarOpen(false)}
            className="md:hidden text-verbena-cream/60 hover:text-white w-9 h-9 flex items-center justify-center shrink-0 -mt-1 -mr-2 rounded hover:bg-verbena-cream/10"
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
                        ? 'bg-gradient-to-r from-verbena-gold/15 to-transparent text-verbena-gold-light border-l-2 border-verbena-gold'
                        : 'text-verbena-cream/60 hover:text-verbena-cream hover:bg-verbena-cream/5'
                }`}
            >
                <Icon
                    size={18}
                    strokeWidth={1.75}
                    className="shrink-0"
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
                                    {auth?.user?.name?.[0]?.toUpperCase() || 'A'}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="text-sm truncate">
                                        {auth?.user?.name}
                                    </div>
                                    <div className="text-xs text-verbena-gold truncate">
                                        Administrator
                                    </div>
                                </div>
                            </div>
                            <Link
                                href="/dashboard"
                                className="flex items-center gap-2 text-xs text-verbena-cream/50 hover:text-verbena-cream transition-colors duration-300 py-2 mb-1"
                            >
                                <LayoutDashboard size={14} strokeWidth={1.75} />
                                Switch to Client View
                            </Link>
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
                        <header className="bg-white border-b border-verbena-border px-3 sm:px-4 md:px-6 py-3 md:py-4 flex items-center justify-between sticky top-0 z-30 gap-2">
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
                            <div className="hidden xs:flex items-center gap-1.5 font-mono text-xs text-verbena-gold-dark bg-verbena-cream px-2 sm:px-3 py-1 rounded shrink-0">
                                <Shield size={12} />
                                <span className="hidden sm:inline">ADMIN MODE</span>
                                <span className="sm:hidden">ADMIN</span>
                            </div>
                        </header>
                        <main className="flex-1 p-3 sm:p-4 md:p-6 lg:p-8">
                            {children}
                        </main>
                    </div>
                </div>
            </div>
        </>
    );
}