import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

export default function ForgotPassword({ status }: { status?: string }) {
    const { data, setData, post, processing, errors } = useForm({ email: '' });

    const formErrors = errors as Record<string, string>;

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('password.email'));
    };

    return (
        <>
            <Head title="Forgot Password — Verbena" />

            <div className="min-h-screen bg-verbena-bg flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
                <div className="w-full max-w-md">
                    <div className="text-center mb-8">
                        <Link href="/" className="font-serif text-3xl text-verbena-text inline-block mb-6">
                            Verbena
                        </Link>
                        <div className="font-mono text-xs uppercase tracking-widest text-verbena-gold mb-2">
                            Password Reset
                        </div>
                        <h1 className="font-serif text-3xl sm:text-4xl text-verbena-text mb-3">
                            Forgot your password?
                        </h1>
                        <p className="text-sm sm:text-base text-verbena-muted">
                            No problem. Enter your email and we'll send you a reset link.
                        </p>
                    </div>

                    {status && (
                        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
                            {status}
                        </div>
                    )}

                    <form onSubmit={submit} className="space-y-5">
                        <div>
                            <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">
                                Email
                            </label>
                            <input
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                autoComplete="username"
                                autoFocus
                                placeholder="you@example.com"
                                className="w-full border border-verbena-border rounded px-4 py-3 bg-verbena-surface text-verbena-text focus:border-verbena-gold focus:outline-none transition text-sm sm:text-base"
                            />
                            {formErrors.email && <div className="text-red-600 text-xs mt-2">{formErrors.email}</div>}
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full bg-verbena-gold text-verbena-dark px-6 py-3 rounded hover:bg-verbena-gold-dark transition font-medium disabled:opacity-50"
                        >
                            {processing ? 'Sending...' : 'Send Reset Link'}
                        </button>
                    </form>

                    <div className="mt-8 text-center text-sm text-verbena-muted">
                        Remember your password?{' '}
                        <Link href={route('login')} className="text-verbena-gold hover:text-verbena-gold-dark transition font-medium">
                            Back to login
                        </Link>
                    </div>
                </div>
            </div>
        </>
    );
}