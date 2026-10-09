import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { Check, X, Loader2, Users } from 'lucide-react';

interface Invitation {
    token: string;
    email: string;
    role: string;
    company: string | null;
    invited_by: string | null;
}

interface Props {
    invitation?: Invitation;
    error?: string;
    alreadyAccepted?: boolean;
    isLoggedIn?: boolean;
    currentUserEmail?: string;
}

export default function AcceptInvitation({ invitation, error, alreadyAccepted, isLoggedIn, currentUserEmail }: Props) {
    const [processing, setProcessing] = useState(false);
    const { errors } = usePage().props as any;

    const handleAccept = () => {
        if (!invitation) return;
        setProcessing(true);
        router.post(`/team/accept/${invitation.token}`, {}, {
            onFinish: () => setProcessing(false),
        });
    };

    return (
        <>
            <Head title="Team Invitation — Verbena" />

            <div className="min-h-screen bg-verbena-bg flex items-center justify-center px-4 sm:px-6 py-12">
                <div className="w-full max-w-md">
                    <div className="text-center mb-8">
                        <Link href="/" className="font-serif text-3xl text-verbena-text inline-flex items-baseline gap-1">
                            Verbena
                            <span className="w-1.5 h-1.5 rounded-full bg-verbena-gold inline-block" />
                        </Link>
                    </div>

                    <div className="bg-verbena-surface border border-verbena-border rounded-lg p-6 md:p-8">
                        {/* Error State */}
                        {error && (
                            <div className="text-center">
                                <div className="w-16 h-16 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-4">
                                    <X size={28} />
                                </div>
                                <h1 className="font-serif text-2xl text-verbena-text mb-3">
                                    Invitation Error
                                </h1>
                                <p className="text-sm text-verbena-muted mb-6">{error}</p>
                                <Link
                                    href="/"
                                    className="inline-block bg-verbena-gold text-verbena-dark px-6 py-3 rounded-md hover:bg-verbena-gold-dark transition text-sm font-medium"
                                >
                                    Go to Homepage
                                </Link>
                            </div>
                        )}

                        {/* Valid Invitation */}
                        {invitation && (
                            <>
                                <div className="text-center mb-6">
                                    <div className="w-16 h-16 rounded-full bg-verbena-gold/10 text-verbena-gold flex items-center justify-center mx-auto mb-4">
                                        <Users size={28} />
                                    </div>
                                    <div className="font-mono text-xs uppercase tracking-[0.25em] text-verbena-gold mb-3">
                                        Team Invitation
                                    </div>
                                    <h1 className="font-serif text-2xl md:text-3xl text-verbena-text mb-3">
                                        Join {invitation.company}
                                    </h1>
                                    <p className="text-sm text-verbena-muted">
                                        {invitation.invited_by || 'Someone'} has invited you to join their team on Verbena.
                                    </p>
                                </div>

                                <div className="bg-verbena-cream border border-verbena-border rounded-md p-4 mb-6">
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-verbena-muted">Company</span>
                                            <span className="text-verbena-text font-medium">{invitation.company}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-verbena-muted">Your role</span>
                                            <span className="text-verbena-text font-medium capitalize">{invitation.role}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-verbena-muted">Invited email</span>
                                            <span className="text-verbena-text text-xs">{invitation.email}</span>
                                        </div>
                                    </div>
                                </div>

                                {errors?.error && (
                                    <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
                                        {errors.error}
                                    </div>
                                )}

                                {!isLoggedIn ? (
                                    <div className="space-y-3">
                                        <p className="text-xs text-verbena-muted text-center mb-3">
                                            Create an account or log in with <strong>{invitation.email}</strong> to accept.
                                        </p>
                                        <Link
                                            href={`/register?invitation=${invitation.token}`}
                                            className="block text-center bg-verbena-gold text-verbena-dark px-6 py-3 rounded-md hover:bg-verbena-gold-dark transition text-sm font-medium"
                                        >
                                            Create Account
                                        </Link>
                                        <Link
                                            href={`/login?invitation=${invitation.token}`}
                                            className="block text-center border border-verbena-border text-verbena-text px-6 py-3 rounded-md hover:border-verbena-text transition text-sm"
                                        >
                                            Log In
                                        </Link>
                                    </div>
                                ) : (
                                    <>
                                        {currentUserEmail && currentUserEmail.toLowerCase() !== invitation.email.toLowerCase() && (
                                            <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded text-amber-800 text-xs">
                                                You're logged in as <strong>{currentUserEmail}</strong>, but this invitation is for <strong>{invitation.email}</strong>. Please log in with the correct account.
                                            </div>
                                        )}
                                        <button
                                            onClick={handleAccept}
                                            disabled={processing}
                                            className="w-full inline-flex items-center justify-center gap-2 bg-verbena-gold text-verbena-dark px-6 py-3 rounded-md hover:bg-verbena-gold-dark transition text-sm font-medium disabled:opacity-50"
                                        >
                                            {processing ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                                            {processing ? 'Accepting...' : 'Accept Invitation'}
                                        </button>
                                    </>
                                )}
                            </>
                        )}
                    </div>

                    <div className="text-center mt-6 text-xs text-verbena-muted">
                        Verbena · Built in Pakistan. Serving the world.
                    </div>
                </div>
            </div>
        </>
    );
}