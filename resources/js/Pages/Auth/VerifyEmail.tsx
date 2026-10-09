import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

export default function VerifyEmail({ status }: { status?: string }) {
    const { post, processing } = useForm({});

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('verification.send'));
    };

    return (
        <>
            <Head title="Verify Email — Verbena" />

            <div className="min-h-screen bg-verbena-bg flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
                <div className="w-full max-w-md">
                    <div className="text-center mb-8">
                        <Link href="/" className="font-serif text-3xl text-verbena-text inline-block mb-6">
                            Verbena
                        </Link>
                        <div className="font-mono text-xs uppercase tracking-widest text-verbena-gold mb-2">
                            Email Verification
                        </div>
                        <h1 className="font-serif text-3xl sm:text-4xl text-verbena-text mb-3">
                            Verify your email
                        </h1>
                        <p className="text-sm sm:text-base text-verbena-muted leading-relaxed">
                            Thanks for signing up! Before getting started, please verify your email address by clicking the link we just sent you.
                        </p>
                    </div>

                    {status === 'verification-link-sent' && (
                        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
                            A new verification link has been sent to your email address.
                        </div>
                    )}

                    <form onSubmit={submit}>
                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full bg-verbena-gold text-verbena-dark px-6 py-3 rounded hover:bg-verbena-gold-dark transition font-medium disabled:opacity-50"
                        >
                            {processing ? 'Sending...' : 'Resend Verification Email'}
                        </button>
                    </form>

                    <div className="mt-8 text-center">
                        <Link
                            href={route('logout')}
                            method="post"
                            as="button"
                            className="text-sm text-verbena-muted hover:text-verbena-gold transition"
                        >
                            Log out
                        </Link>
                    </div>
                </div>
            </div>
        </>
    );
}