import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

export default function ConfirmPassword() {
    const { data, setData, post, processing, errors, reset } = useForm({ password: '' });

    const formErrors = errors as Record<string, string>;

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('password.confirm'), {
            onFinish: () => reset(),
        });
    };

    return (
        <>
            <Head title="Confirm Password — Verbena" />

            <div className="min-h-screen bg-verbena-bg flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
                <div className="w-full max-w-md">
                    <div className="text-center mb-8">
                        <Link href="/" className="font-serif text-3xl text-verbena-text inline-block mb-6">
                            Verbena
                        </Link>
                        <div className="font-mono text-xs uppercase tracking-widest text-verbena-gold mb-2">
                            Secure Area
                        </div>
                        <h1 className="font-serif text-3xl sm:text-4xl text-verbena-text mb-3">
                            Confirm password
                        </h1>
                        <p className="text-sm sm:text-base text-verbena-muted">
                            This is a secure area. Please confirm your password before continuing.
                        </p>
                    </div>

                    <form onSubmit={submit} className="space-y-5">
                        <div>
                            <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">
                                Password
                            </label>
                            <input
                                type="password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                autoComplete="current-password"
                                autoFocus
                                placeholder="••••••••"
                                className="w-full border border-verbena-border rounded px-4 py-3 bg-verbena-surface text-verbena-text focus:border-verbena-gold focus:outline-none transition text-sm sm:text-base"
                            />
                            {formErrors.password && <div className="text-red-600 text-xs mt-2">{formErrors.password}</div>}
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full bg-verbena-gold text-verbena-dark px-6 py-3 rounded hover:bg-verbena-gold-dark transition font-medium disabled:opacity-50"
                        >
                            {processing ? 'Confirming...' : 'Confirm'}
                        </button>
                    </form>
                </div>
            </div>
        </>
    );
}