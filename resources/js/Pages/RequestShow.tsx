import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, router } from '@inertiajs/react';
import axios from 'axios';
import { useEffect, useState } from 'react';
import { Check, ArrowRight, Sparkles } from 'lucide-react';

interface ContentRequest {
    id: number;
    type: string;
    title: string;
    topic: string;
    status: string;
    error_message: string | null;
    content_piece_id: number | null;
    is_ai_generated?: boolean;
    created_at: string;
}

interface Props {
    request: ContentRequest;
    userEmail?: string;
}

export default function RequestShow({ request, userEmail }: Props) {
    const [status, setStatus] = useState(request.status);
    const [errorMessage, setErrorMessage] = useState(request.error_message);
    const [progress, setProgress] = useState(0);

    // Simulated progress bar — fills to 95% over ~90 seconds
    useEffect(() => {
        if (status !== 'in_progress' && status !== 'pending') return;

        const interval = setInterval(() => {
            setProgress((p) => {
                if (p >= 95) return p; // Cap at 95 until complete
                // Fast at start, slower near end (natural feel)
                const increment = p < 30 ? 1.2 : p < 60 ? 0.8 : 0.4;
                return Math.min(p + increment, 95);
            });
        }, 500);

        return () => clearInterval(interval);
    }, [status]);

    // On hosts with no queue worker the draft is written when this page asks
    // for it; elsewhere the call just returns the current status.
    useEffect(() => {
        if (!request.is_ai_generated || request.status !== 'in_progress') return;

        axios
            .post(`/requests/${request.id}/generate`)
            .then(({ data }) => {
                setStatus(data.status);
                setErrorMessage(data.error_message);
                if (data.status === 'completed' && data.content_piece_id) {
                    setProgress(100);
                    setTimeout(() => router.visit(`/content/${data.content_piece_id}`), 400);
                }
            })
            .catch(() => {
                // The status poll below keeps checking.
            });
    }, [request.id]);

    // Polling for status
    useEffect(() => {
        if (status === 'completed' || status === 'failed') return;

        const poll = setInterval(async () => {
            try {
                const res = await fetch(`/requests/${request.id}/status`, {
                    headers: { Accept: 'application/json' },
                });
                const data = await res.json();

                if (data.status !== status) {
                    setStatus(data.status);
                    setErrorMessage(data.error_message);
                }

                if (data.status === 'completed' && data.content_piece_id) {
                    setProgress(100);
                    clearInterval(poll);
                    setTimeout(() => {
                        router.visit(`/content/${data.content_piece_id}`);
                    }, 400);
                }
            } catch (e) {
                console.error('Poll failed', e);
            }
        }, 5000);

        return () => clearInterval(poll);
    }, [status, request.id]);

    const isWorking = status === 'in_progress' || status === 'pending';

    return (
        <AppLayout
            header={
                <h1 className="font-serif text-xl sm:text-2xl text-verbena-text truncate">
                    Generating Content
                </h1>
            }
        >
            <Head title="Generating — Verbena" />

            {/* Back link */}
            <div className="mb-6 md:mb-8 text-sm">
                <Link
                    href="/requests"
                    className="inline-flex items-center gap-1.5 text-verbena-muted hover:text-verbena-gold transition"
                >
                    <ArrowRight size={14} className="rotate-180" />
                    Back to Requests
                </Link>
            </div>

            <div className="max-w-2xl mx-auto">
                {/* ================= WORKING ================= */}
                {isWorking && (
                    <div className="bg-verbena-surface border border-verbena-border rounded-xl overflow-hidden">
                        {/* Top gold accent */}
                        <div className="h-1 bg-gradient-to-r from-transparent via-verbena-gold to-transparent" />

                        <div className="p-8 md:p-12 text-center relative overflow-hidden">
                            {/* Subtle glow */}
                            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-80 bg-verbena-gold/[0.03] rounded-full blur-3xl pointer-events-none" />

                            {/* Orb */}
                            <div className="relative z-10 flex justify-center mb-8">
                                <div className="relative w-20 h-20 md:w-24 md:h-24">
                                    <div
                                        className="absolute inset-0 rounded-full border-2 border-transparent border-t-verbena-gold border-r-verbena-gold/40 animate-spin"
                                        style={{ animationDuration: '1.8s' }}
                                    />
                                    <div className="absolute inset-2 rounded-full border border-verbena-gold/20" />
                                    <div className="absolute inset-5 rounded-full bg-gradient-to-br from-verbena-gold/40 to-verbena-gold/10 flex items-center justify-center">
                                        <Sparkles
                                            size={20}
                                            className="text-verbena-gold"
                                            strokeWidth={1.75}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Label + Headline */}
                            <div className="relative z-10 mb-8">
                                <div className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.25em] text-verbena-gold mb-4">
                                    In Progress
                                </div>
                                <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl text-verbena-text mb-3 leading-tight">
                                    Your content is being written.
                                </h2>
                                <p className="text-sm md:text-base text-verbena-muted max-w-md mx-auto leading-[1.6]">
                                    Typically ready in 1–2 minutes.
                                </p>
                            </div>

                            {/* Progress bar */}
                            <div className="relative z-10 max-w-sm mx-auto mb-8">
                                <div className="h-1 bg-verbena-border rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-gradient-to-r from-verbena-gold-dark via-verbena-gold to-verbena-gold-light rounded-full transition-all duration-500 ease-out"
                                        style={{ width: `${progress}%` }}
                                    />
                                </div>
                                <div className="mt-2.5 flex items-center justify-between">
                                    <span className="font-mono text-[10px] uppercase tracking-wider text-verbena-muted">
                                        Generating
                                    </span>
                                    <span className="font-mono text-[10px] text-verbena-text font-medium">
                                        {Math.round(progress)}%
                                    </span>
                                </div>
                            </div>

                            {/* Request context */}
                            <div className="relative z-10 bg-verbena-cream/60 border border-verbena-border rounded-lg p-4 md:p-5 text-left">
                                <div className="font-mono text-[10px] uppercase tracking-wider text-verbena-muted mb-2">
                                    Request
                                </div>
                                <div className="font-serif text-base md:text-lg text-verbena-text mb-1.5 leading-snug">
                                    {request.title}
                                </div>
                                <span className="font-mono text-[10px] uppercase tracking-wider text-verbena-gold">
                                    {request.type}
                                </span>
                            </div>

                            {/* Notification hint */}
                            {userEmail && (
                                <p className="relative z-10 text-xs md:text-sm text-verbena-muted mt-6 leading-[1.6]">
                                    We'll email{' '}
                                    <span className="text-verbena-text font-medium break-all">
                                        {userEmail}
                                    </span>{' '}
                                    when it's ready.
                                </p>
                            )}
                        </div>
                    </div>
                )}

                {/* ================= COMPLETED ================= */}
                {status === 'completed' && (
                    <div className="bg-verbena-surface border border-verbena-border rounded-xl overflow-hidden">
                        <div className="h-1 bg-gradient-to-r from-transparent via-green-500 to-transparent" />
                        <div className="p-10 md:p-14 text-center">
                            <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-green-50 border border-green-200 flex items-center justify-center">
                                <Check size={28} className="text-green-600" strokeWidth={2.5} />
                            </div>
                            <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-green-600 mb-3">
                                Complete
                            </div>
                            <h2 className="font-serif text-2xl md:text-3xl text-verbena-text mb-2">
                                Your content is ready.
                            </h2>
                            <p className="text-sm text-verbena-muted">
                                Taking you there now...
                            </p>
                        </div>
                    </div>
                )}

                {/* ================= FAILED ================= */}
                {status === 'failed' && (
                    <div className="bg-verbena-surface border border-verbena-border rounded-xl overflow-hidden">
                        <div className="h-1 bg-gradient-to-r from-transparent via-amber-500 to-transparent" />
                        <div className="p-8 md:p-12 text-center">
                            <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center">
                                <span className="font-serif text-2xl text-amber-600">!</span>
                            </div>
                            <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-amber-600 mb-3">
                                Something went wrong
                            </div>
                            <h2 className="font-serif text-2xl md:text-3xl text-verbena-text mb-3">
                                We hit a snag.
                            </h2>
                            <p className="text-sm text-verbena-muted mb-8 max-w-md mx-auto leading-[1.6]">
                                Our AI is experiencing high demand. This is temporary — please try again.
                            </p>

                            <div className="flex flex-col sm:flex-row gap-3 justify-center">
                                <button
                                    onClick={() => router.visit('/content/create')}
                                    className="inline-flex items-center justify-center gap-2 bg-verbena-gold text-verbena-dark px-6 py-3 rounded-md hover:bg-verbena-gold-dark transition text-sm font-medium"
                                >
                                    Try Again
                                    <ArrowRight size={14} />
                                </button>
                                <Link
                                    href="/requests"
                                    className="inline-flex items-center justify-center border border-verbena-border text-verbena-text px-6 py-3 rounded-md hover:border-verbena-text transition text-sm"
                                >
                                    Back to Requests
                                </Link>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}