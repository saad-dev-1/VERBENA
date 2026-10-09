import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { Lightbulb } from 'lucide-react';

interface ContentRequest {
    id: number;
    type: string;
    title: string;
    topic: string;
    status: string;
    error_message: string | null;
    content_piece_id: number | null;
    created_at: string;
}

interface Props {
    request: ContentRequest;
    userEmail?: string;
}

export default function RequestShow({ request, userEmail }: Props) {
    const [status, setStatus] = useState(request.status);
    const [errorMessage, setErrorMessage] = useState(request.error_message);
    const [dots, setDots] = useState('');
    const [elapsed, setElapsed] = useState(0);

    useEffect(() => {
        if (status !== 'in_progress' && status !== 'pending') return;
        const interval = setInterval(() => {
            setDots((d) => (d.length >= 3 ? '' : d + '.'));
        }, 500);
        return () => clearInterval(interval);
    }, [status]);

    useEffect(() => {
        if (status !== 'in_progress' && status !== 'pending') return;
        const start = new Date(request.created_at).getTime();
        const interval = setInterval(() => {
            setElapsed(Math.floor((Date.now() - start) / 1000));
        }, 1000);
        return () => clearInterval(interval);
    }, [status, request.created_at]);

    useEffect(() => {
        if (status === 'completed' || status === 'failed') return;

        const poll = setInterval(async () => {
            try {
                const res = await fetch(`/requests/${request.id}/status`, {
                    headers: { 'Accept': 'application/json' },
                });
                const data = await res.json();

                if (data.status !== status) {
                    setStatus(data.status);
                    setErrorMessage(data.error_message);
                }

                if (data.status === 'completed' && data.content_piece_id) {
                    clearInterval(poll);
                    router.visit(`/content/${data.content_piece_id}`);
                }
            } catch (e) {
                console.error('Poll failed', e);
            }
        }, 5000);

        return () => clearInterval(poll);
    }, [status, request.id]);

    const formatElapsed = (secs: number) => {
        if (secs < 60) return `${secs}s`;
        const mins = Math.floor(secs / 60);
        const s = secs % 60;
        return `${mins}m ${s}s`;
    };

    return (
        <AppLayout header={<h1 className="font-serif text-xl sm:text-2xl text-verbena-text">Generating Content</h1>}>
            <Head title="Generating — Verbena" />

            <div className="mb-5 md:mb-6 text-sm">
                <Link href="/requests" className="text-verbena-muted hover:text-verbena-gold transition">
                    ← Back to Requests
                </Link>
            </div>

            <div className="max-w-2xl mx-auto">
                <div className="bg-verbena-surface border border-verbena-border rounded-lg p-6 md:p-12 text-center">
                    {(status === 'in_progress' || status === 'pending') && (
                        <>
                            <div className="w-16 h-16 md:w-20 md:h-20 mx-auto mb-5 md:mb-6 relative">
                                <div className="absolute inset-0 rounded-full border-4 border-verbena-border" />
                                <div className="absolute inset-0 rounded-full border-4 border-verbena-gold border-t-transparent animate-spin" />
                            </div>
                            <div className="font-mono text-xs uppercase tracking-widest text-verbena-gold mb-3">
                                AI Working
                            </div>
                            <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl text-verbena-text mb-4">
                                Writing your content{dots}
                            </h2>
                            <p className="text-sm md:text-base text-verbena-muted mb-4 max-w-md mx-auto">
    Our AI is researching and drafting your content. This usually takes <strong className="text-verbena-text">1-2 minutes</strong>. During high demand, it may take a bit longer.
</p>

                            {elapsed > 0 && (
                                <div className="text-xs md:text-sm text-verbena-muted mb-6 md:mb-8">
                                    Elapsed: <span className="font-mono text-verbena-text">{formatElapsed(elapsed)}</span>
                                </div>
                            )}

                            <div className="bg-verbena-gold/10 border-2 border-verbena-gold/40 rounded-lg p-4 md:p-5 text-left mb-5 md:mb-6">
                                    <div className="font-mono text-xs uppercase tracking-widest text-verbena-gold mb-2 flex items-center gap-2">
                                    <Lightbulb size={12} />
                                    You Can Close This Tab
                                </div>
                                <p className="text-xs md:text-sm text-verbena-text mb-2">
                                    You don't need to wait here. Go about your day.
                                </p>
                                <p className="text-xs md:text-sm text-verbena-muted">
                                    {userEmail ? (
                                        <>We'll email you at <strong className="text-verbena-text break-all">{userEmail}</strong> when your content is ready.</>
                                    ) : (
                                        <>Your content will appear in your dashboard when ready.</>
                                    )}
                                </p>
                            </div>

                            <div className="bg-verbena-cream border border-verbena-border rounded-lg p-4 text-left">
                                <div className="font-mono text-xs uppercase tracking-widest text-verbena-muted mb-2">
                                    Your Request
                                </div>
                                <div className="font-medium text-verbena-text mb-1 text-sm md:text-base">{request.title}</div>
                                <div className="text-xs text-verbena-muted capitalize">{request.type}</div>
                            </div>
                        </>
                    )}

                    {status === 'completed' && (
                        <>
                            <div className="w-16 h-16 md:w-20 md:h-20 mx-auto mb-5 md:mb-6 rounded-full bg-green-100 flex items-center justify-center">
                                <span className="text-3xl md:text-4xl text-green-600">✓</span>
                            </div>
                            <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl text-verbena-text mb-4">
                                Content ready!
                            </h2>
                            <p className="text-sm md:text-base text-verbena-muted mb-6 md:mb-8">
                                Taking you to your content now...
                            </p>
                        </>
                    )}

                    {status === 'failed' && (
                        <>
                            <div className="w-16 h-16 md:w-20 md:h-20 mx-auto mb-5 md:mb-6 rounded-full bg-amber-100 flex items-center justify-center">
                                <span className="text-3xl md:text-4xl text-amber-600">!</span>
                            </div>
                            <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl text-verbena-text mb-4">
                                We hit a snag.
                            </h2>
                            <p className="text-sm md:text-base text-verbena-muted mb-4 max-w-md mx-auto">
                                Our AI is experiencing high demand right now. This is temporary — please try again.
                            </p>
                            <p className="text-xs md:text-sm text-verbena-muted mb-6 md:mb-8">
                                If this keeps happening, our team will look into it.
                            </p>

                            <div className="flex flex-col sm:flex-row gap-3 justify-center">
                                <button
                                    onClick={() => router.visit('/content/create')}
                                    className="bg-verbena-gold text-verbena-dark px-6 py-3 rounded hover:bg-verbena-gold-dark transition text-sm font-medium"
                                >
                                    Try Again
                                </button>
                                <Link
                                    href="/requests"
                                    className="border border-verbena-border text-verbena-text px-6 py-3 rounded hover:border-verbena-text transition text-sm text-center"
                                >
                                    Back to Requests
                                </Link>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}