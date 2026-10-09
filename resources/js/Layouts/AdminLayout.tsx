import { Link, usePage } from '@inertiajs/react';
import { PropsWithChildren, ReactNode, useState } from 'react';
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

interface Props extends PropsWithChildren {
    header?: ReactNode;
}

export default function AdminLayout({ header, children }: Props) {
    const { auth, impersonating } = usePage().props as any;
    const [sidebarOpen, setSidebarOpen] = useState(false);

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

    const currentPath = typeof window !== 'undefined' ? window.location.pathname : '';

    return (
        <div className="min-h-screen bg-verbena-bg flex flex-col">
            <ToastContainer />
            <FlashHandler />

            {impersonating && (
                <div className="bg-red-500 text-white px-6 py-2 text-sm flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                        <Shield size={16} />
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

            <div className="flex flex-1">
                {/* Sidebar */}
                <aside
                    className={`fixed md:static inset-y-0 left-0 z-40 w-64 bg-black text-verbena-cream transform transition-transform duration-300 flex flex-col ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
                >
                    {/* Logo — fixed */}
                    <div className="p-6 border-b border-verbena-cream/10 flex-shrink-0">
                        <Link
                            href="/admin/dashboard"
                            className="font-serif text-2xl hover:text-red-400 transition-colors duration-300 inline-flex items-baseline gap-1"
                        >
                            Verbena
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500 inline-block" />
                        </Link>
                        <div className="font-mono text-xs text-red-400 uppercase tracking-widest mt-1">
                            Admin Panel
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
                                    className={`flex items-center gap-3 px-4 py-2.5 rounded-md transition-all duration-200 ${
                                        isActive
                                            ? 'bg-gradient-to-r from-red-500/15 to-transparent text-red-300 border-l-2 border-red-400'
                                            : 'text-verbena-cream/60 hover:text-verbena-cream hover:bg-verbena-cream/5 hover:translate-x-0.5'
                                    }`}
                                >
                                    <Icon size={18} strokeWidth={1.75} />
                                    <span className="text-sm">{item.name}</span>
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Bottom — fixed, no overlap */}
                    <div className="flex-shrink-0 p-4 border-t border-verbena-cream/10">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 rounded-full bg-red-500 text-white flex items-center justify-center font-serif text-lg flex-shrink-0">
                                {auth?.user?.name?.[0]?.toUpperCase() || 'A'}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="text-sm truncate">{auth?.user?.name}</div>
                                <div className="text-xs text-red-400 truncate">Administrator</div>
                            </div>
                        </div>
                        <Link
                            href="/dashboard"
                            className="flex items-center gap-2 text-xs text-verbena-cream/50 hover:text-verbena-cream transition-colors duration-300 py-1 mb-1"
                        >
                            <LayoutDashboard size={14} strokeWidth={1.75} />
                            Switch to Client View
                        </Link>
                        <Link
                            href="/logout"
                            method="post"
                            as="button"
                            className="w-full flex items-center gap-2 text-xs text-verbena-cream/50 hover:text-red-400 transition-colors duration-300 py-1"
                        >
                            <LogOut size={14} strokeWidth={1.75} />
                            Logout
                        </Link>
                    </div>
                </aside>

                {sidebarOpen && (
                    <div
                        className="fixed inset-0 bg-black/50 z-30 md:hidden"
                        onClick={() => setSidebarOpen(false)}
                    />
                )}

                {/* Main */}
                <div className="flex-1 flex flex-col min-w-0">
                    <header className="bg-white border-b border-verbena-border px-6 py-4 flex items-center justify-between sticky top-0 z-30">
                        <button
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            className="md:hidden text-verbena-text w-10 h-10 flex items-center justify-center rounded-md hover:bg-verbena-cream transition-colors duration-200"
                            aria-label="Toggle menu"
                        >
                            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
                        </button>
                        <div className="flex-1 md:ml-0 ml-4">{header}</div>
                        <div className="flex items-center gap-1.5 font-mono text-xs text-red-600 bg-red-50 px-3 py-1 rounded">
                            <Shield size={12} />
                            ADMIN MODE
                        </div>
                    </header>
                    <main className="flex-1 p-4 sm:p-6 md:p-8">{children}</main>
                </div>
            </div>
        </div>
    );
}