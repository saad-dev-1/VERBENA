import { Link, usePage } from '@inertiajs/react';
import { PropsWithChildren, useState } from 'react';
import ToastContainer from '@/Components/ToastContainer';
import FlashHandler from '@/Components/FlashHandler';
import { Menu, X } from 'lucide-react';

export default function PublicLayout({ children }: PropsWithChildren) {
    const { auth } = usePage().props as any;
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const navLinks = [
        { name: 'Services', href: '/services' },
        { name: 'Pricing', href: '/pricing' },
        { name: 'About', href: '/about' },
        { name: 'Blog', href: '/blog' },
    ];

    return (
        <div className="min-h-screen bg-verbena-bg">
            <ToastContainer />
            <FlashHandler />

            {/* ============================================
                PREMIUM NAVBAR
               ============================================ */}
            <nav className="fixed top-0 left-0 right-0 z-50 bg-verbena-bg/80 backdrop-blur-lg border-b border-verbena-border/60">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="h-16 md:h-20 flex items-center justify-between gap-6">
                        {/* Logo */}
                        <Link
                            href="/"
                            className="font-serif text-xl sm:text-2xl text-verbena-text hover:text-verbena-gold transition-colors duration-300 flex items-baseline gap-1"
                        >
                            Verbena
                            <span className="w-1.5 h-1.5 rounded-full bg-verbena-gold inline-block" />
                        </Link>

                        {/* Desktop nav */}
                        <div className="hidden md:flex items-center gap-1">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.name}
                                    href={link.href}
                                    className="relative text-sm text-verbena-muted hover:text-verbena-text transition-colors duration-300 group px-4 py-2"
                                >
                                    <span className="relative z-10">{link.name}</span>
                                    <span className="absolute bottom-1 left-4 right-4 h-px bg-verbena-gold scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
                                </Link>
                            ))}
                        </div>

                        {/* Desktop auth */}
                        <div className="hidden md:flex items-center gap-3">
                            {auth?.user ? (
                                <Link
                                    href="/dashboard"
                                    className="btn-premium text-sm bg-verbena-gold text-verbena-dark px-5 py-2.5 rounded-md hover:bg-verbena-gold-dark transition-all duration-300 hover:shadow-xl hover:shadow-verbena-gold/15 font-medium"
                                >
                                    Dashboard
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href="/login"
                                        className="text-sm text-verbena-muted hover:text-verbena-text transition-colors duration-300 px-4 py-2"
                                    >
                                        Login
                                    </Link>
                                    <Link
                                        href="/register"
                                        className="btn-premium text-sm bg-verbena-gold text-verbena-dark px-5 py-2.5 rounded-md hover:bg-verbena-gold-dark transition-all duration-300 hover:shadow-xl hover:shadow-verbena-gold/15 font-medium"
                                    >
                                        Get Started
                                    </Link>
                                </>
                            )}
                        </div>

                        <button
    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
    className="md:hidden w-10 h-10 flex items-center justify-center text-verbena-text hover:bg-verbena-cream rounded-md transition-colors duration-300"
    aria-label="Toggle menu"
>
    {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
</button>
                    </div>
                </div>

                {/* Mobile menu */}
                {mobileMenuOpen && (
                    <div className="md:hidden border-t border-verbena-border bg-verbena-bg/95 backdrop-blur-xl animate-fade-in">
                        <div className="px-4 py-6 space-y-1">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.name}
                                    href={link.href}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="block px-4 py-3 rounded-md text-verbena-text hover:bg-verbena-cream transition-colors duration-200 text-base"
                                >
                                    {link.name}
                                </Link>
                            ))}
                            <div className="pt-4 mt-4 border-t border-verbena-border space-y-3">
                                {auth?.user ? (
                                    <Link
                                        href="/dashboard"
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="block text-center bg-verbena-gold text-verbena-dark px-4 py-3 rounded-md font-medium"
                                    >
                                        Go to Dashboard
                                    </Link>
                                ) : (
                                    <>
                                        <Link
                                            href="/login"
                                            onClick={() => setMobileMenuOpen(false)}
                                            className="block text-center border border-verbena-border px-4 py-3 rounded-md text-verbena-text"
                                        >
                                            Login
                                        </Link>
                                        <Link
                                            href="/register"
                                            onClick={() => setMobileMenuOpen(false)}
                                            className="block text-center bg-verbena-gold text-verbena-dark px-4 py-3 rounded-md font-medium"
                                        >
                                            Get Started
                                        </Link>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </nav>

            {/* ============================================
                MAIN CONTENT
               ============================================ */}
            <main className="pt-16 md:pt-20">{children}</main>

            {/* ============================================
                PREMIUM FOOTER
               ============================================ */}
            <footer className="bg-dark-premium grain-overlay text-verbena-cream relative overflow-hidden">
                {/* Gold radial accent — subtle */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[200px] bg-verbena-gold/[0.04] rounded-full blur-[120px] pointer-events-none" />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 relative z-10">
                    {/* Top section */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-16 mb-16">
                        {/* Brand */}
                        <div className="lg:col-span-5">
                            <Link
                                href="/"
                                className="font-serif text-3xl md:text-4xl mb-6 inline-flex items-baseline gap-1.5 hover:text-verbena-gold transition-colors duration-300"
                            >
                                Verbena
                                <span className="w-1.5 h-1.5 rounded-full bg-verbena-gold inline-block" />
                            </Link>
                            <p className="text-verbena-cream/60 text-sm md:text-base leading-relaxed max-w-md mb-8">
                                Words that work. AI-native content studio for businesses that want measurable growth.
                            </p>

                            {/* Contact info */}
                            <div className="space-y-2">
                                <a
                                    href="mailto:sa1717595@gmail.com"
                                    className="text-verbena-cream/70 hover:text-verbena-gold transition-colors duration-300 text-sm inline-block"
                                >
                                    sa1717595@gmail.com
                                </a>
                                <div className="text-verbena-cream/40 text-xs font-mono tracking-widest uppercase">
                                    Karachi, Pakistan
                                </div>
                            </div>
                        </div>

                        {/* Company links */}
                        <div className="lg:col-span-2">
                            <div className="font-mono text-xs uppercase tracking-[0.2em] text-verbena-gold mb-5">
                                Company
                            </div>
                            <div className="flex flex-col gap-3 text-sm">
                                <Link
                                    href="/about"
                                    className="text-verbena-cream/60 hover:text-verbena-cream transition-all duration-300 hover:translate-x-1 inline-block"
                                >
                                    About
                                </Link>
                                <Link
                                    href="/blog"
                                    className="text-verbena-cream/60 hover:text-verbena-cream transition-all duration-300 hover:translate-x-1 inline-block"
                                >
                                    Blog
                                </Link>
                                <Link
                                    href="/contact"
                                    className="text-verbena-cream/60 hover:text-verbena-cream transition-all duration-300 hover:translate-x-1 inline-block"
                                >
                                    Contact
                                </Link>
                            </div>
                        </div>

                        {/* Product links */}
                        <div className="lg:col-span-2">
                            <div className="font-mono text-xs uppercase tracking-[0.2em] text-verbena-gold mb-5">
                                Product
                            </div>
                            <div className="flex flex-col gap-3 text-sm">
                                <Link
                                    href="/services"
                                    className="text-verbena-cream/60 hover:text-verbena-cream transition-all duration-300 hover:translate-x-1 inline-block"
                                >
                                    Services
                                </Link>
                                <Link
                                    href="/pricing"
                                    className="text-verbena-cream/60 hover:text-verbena-cream transition-all duration-300 hover:translate-x-1 inline-block"
                                >
                                    Pricing
                                </Link>
                                <Link
                                    href="/register"
                                    className="text-verbena-cream/60 hover:text-verbena-cream transition-all duration-300 hover:translate-x-1 inline-block"
                                >
                                    Get Started
                                </Link>
                            </div>
                        </div>

                        {/* CTA Block */}
                        <div className="lg:col-span-3">
                            <div className="font-mono text-xs uppercase tracking-[0.2em] text-verbena-gold mb-5">
                                Start Today
                            </div>
                            <p className="text-verbena-cream/60 text-sm mb-5 leading-relaxed">
                                Book a free 30-minute content audit. No pitch, no pressure.
                            </p>
                            <Link
                                href="/register"
                                className="btn-premium inline-block bg-verbena-gold text-verbena-dark px-6 py-3 rounded-md text-sm font-medium hover:bg-verbena-gold-dark transition-all duration-300 hover:shadow-xl hover:shadow-verbena-gold/20"
                            >
                                Book Free Audit →
                            </Link>
                        </div>
                    </div>

                    {/* Bottom section */}
                    <div className="pt-8 border-t border-verbena-cream/10 flex flex-col md:flex-row justify-between gap-4 text-xs">
                        <div className="text-verbena-cream/50">
                            © {new Date().getFullYear()} Verbena. All rights reserved.
                        </div>
                        <div className="flex flex-col md:flex-row items-start md:items-center gap-4 md:gap-6">
                                                    <div className="flex flex-wrap gap-x-6 gap-y-2">
                            <Link href="/terms" className="text-verbena-cream/50 hover:text-verbena-gold transition-colors duration-300">
                                Terms
                            </Link>
                            <Link href="/privacy" className="text-verbena-cream/50 hover:text-verbena-gold transition-colors duration-300">
                                Privacy
                            </Link>
                            <Link href="/refund" className="text-verbena-cream/50 hover:text-verbena-gold transition-colors duration-300">
                                Refunds
                            </Link>
                            <Link href="/cookies" className="text-verbena-cream/50 hover:text-verbena-gold transition-colors duration-300">
                                Cookies
                            </Link>
                        </div>
                            <div className="font-mono text-verbena-cream/40 tracking-widest uppercase">
                                Built in Pakistan · Serving the World
                            </div>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}