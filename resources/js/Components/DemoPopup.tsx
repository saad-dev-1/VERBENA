import { Link, router, usePage } from '@inertiajs/react';
import { X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

/**
 * A one-time invitation on the public site: try the live demo (or, when the
 * demo is off, the founding-client offer). It opens after a visitor has
 * spent some time on the page or scrolled well down, never for signed-in
 * users, and not again for a week once closed.
 */

const STORAGE_KEY = 'verbena.popup.closedAt';
const WEEK = 7 * 24 * 60 * 60 * 1000;

function recentlyClosed(): boolean {
    try {
        const at = Number(localStorage.getItem(STORAGE_KEY));
        return Boolean(at) && Date.now() - at < WEEK;
    } catch {
        return false;
    }
}

export default function DemoPopup() {
    const { auth, demo } = usePage().props as {
        auth?: { user?: unknown };
        demo?: { enabled: boolean };
    };
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState<null | 'client' | 'admin'>(null);
    const dialogRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (auth?.user || recentlyClosed()) return;

        let shown = false;
        const show = () => {
            if (shown || recentlyClosed()) return;
            shown = true;
            setOpen(true);
        };
        const timer = window.setTimeout(show, 15000);
        const onScroll = () => {
            const seen = (window.scrollY + window.innerHeight) / document.body.scrollHeight;
            if (seen > 0.55) show();
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => {
            clearTimeout(timer);
            window.removeEventListener('scroll', onScroll);
        };
    }, [auth?.user]);

    const close = () => {
        setOpen(false);
        try {
            localStorage.setItem(STORAGE_KEY, String(Date.now()));
        } catch {
            /* private mode: it simply shows again next visit */
        }
    };

    useEffect(() => {
        if (!open) return;
        // Move focus into the dialog (not onto a button, so no focus ring flashes).
        dialogRef.current?.focus();
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open]);

    // Warm the photo up so it is ready when the dialog opens.
    useEffect(() => {
        if (auth?.user) return;
        const img = new Image();
        img.src = '/images/case-studies/case-lumen-coffee.webp';
    }, [auth?.user]);

    if (!open) return null;

    const signIn = (who: 'client' | 'admin') => {
        setLoading(who);
        try {
            localStorage.setItem(STORAGE_KEY, String(Date.now()));
        } catch {
            /* ignore */
        }
        router.post(route(`demo.${who}`), {}, { onFinish: () => setLoading(null) });
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-3 sm:p-6">
            <button
                type="button"
                className="absolute inset-0 bg-verbena-dark/60 backdrop-blur-sm cursor-default"
                aria-label="Close"
                tabIndex={-1}
                onClick={close}
            />

            <div
                ref={dialogRef}
                tabIndex={-1}
                style={{ outline: 'none' }}
                role="dialog"
                aria-modal="true"
                aria-labelledby="demo-popup-title"
                className="popup-in relative w-full max-w-3xl bg-verbena-surface rounded-2xl overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-5"
            >
                <button
                    type="button"
                    onClick={close}
                    className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-verbena-surface/90 border border-verbena-border flex items-center justify-center text-verbena-muted hover:text-verbena-text transition"
                    aria-label="Close"
                >
                    <X size={16} />
                </button>

                {/* Photo */}
                <div className="hidden md:block md:col-span-2 relative bg-verbena-cream">
                    <picture>
                        <source srcSet="/images/case-studies/case-lumen-coffee.webp" type="image/webp" />
                        <img
                            src="/images/case-studies/case-lumen-coffee.jpg"
                            alt=""
                            className="absolute inset-0 w-full h-full object-cover"
                        />
                    </picture>
                    <div className="absolute inset-0 bg-gradient-to-t from-verbena-dark/80 via-verbena-dark/10 to-transparent" />
                    <div className="absolute left-5 right-5 bottom-5 text-verbena-cream">
                        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-verbena-gold mb-1">Sample client</div>
                        <div className="font-serif text-xl leading-tight">Lumen Coffee Roasters</div>
                    </div>
                </div>

                {/* Copy */}
                <div className="md:col-span-3 p-6 sm:p-8 md:p-10">
                    {demo?.enabled ? (
                        <>
                            <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-verbena-gold mb-3">
                                Live demo · no sign-up
                            </div>
                            <h2 id="demo-popup-title" className="font-serif text-3xl sm:text-4xl leading-[1.05] tracking-[-0.02em] text-verbena-text mb-3">
                                See Verbena from the inside.
                            </h2>
                            <p className="text-sm sm:text-base text-verbena-muted leading-relaxed mb-6">
                                Sign in as a sample client and ask the AI for a real draft. It takes about 30 seconds. Or look around the admin side.
                            </p>
                            <div className="flex flex-col sm:flex-row gap-2.5">
                                <button
                                    type="button"
                                    onClick={() => signIn('client')}
                                    disabled={loading !== null}
                                    className="btn-premium flex-1 bg-verbena-dark text-verbena-cream px-5 py-3.5 rounded-md text-sm font-medium hover:bg-black transition disabled:opacity-60"
                                >
                                    {loading === 'client' ? 'Opening…' : 'Try the client demo'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => signIn('admin')}
                                    disabled={loading !== null}
                                    className="flex-1 border border-verbena-border text-verbena-text px-5 py-3.5 rounded-md text-sm hover:border-verbena-text transition disabled:opacity-60"
                                >
                                    {loading === 'admin' ? 'Opening…' : 'Admin demo'}
                                </button>
                            </div>
                            <p className="mt-4 text-xs text-verbena-muted">Sample data only. Nothing you change is saved.</p>
                        </>
                    ) : (
                        <>
                            <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-verbena-gold mb-3">
                                Founding client program
                            </div>
                            <h2 id="demo-popup-title" className="font-serif text-3xl sm:text-4xl leading-[1.05] tracking-[-0.02em] text-verbena-text mb-3">
                                50% off your first three months.
                            </h2>
                            <p className="text-sm sm:text-base text-verbena-muted leading-relaxed mb-6">
                                We are taking on our first ten clients. Get a free 30-minute content audit and founding pricing.
                            </p>
                            <Link
                                href="/contact"
                                onClick={close}
                                className="btn-premium inline-block bg-verbena-gold text-verbena-dark px-6 py-3.5 rounded-md text-sm font-medium hover:bg-verbena-gold-dark transition"
                            >
                                Book a free audit →
                            </Link>
                        </>
                    )}
                    <button type="button" onClick={close} className="block mt-5 text-xs text-verbena-muted hover:text-verbena-text underline underline-offset-2">
                        No thanks
                    </button>
                </div>
            </div>
        </div>
    );
}
