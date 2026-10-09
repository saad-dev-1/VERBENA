import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

interface ResetForm {
    token: string;
    email: string;
    password: string;
    password_confirmation: string;
}

interface Props {
    token: string;
    email: string;
}

export default function ResetPassword({ token, email }: Props) {
    const { data, setData, post, processing, errors, reset } = useForm<ResetForm>({
        token,
        email,
        password: '',
        password_confirmation: '',
    });

    const formErrors = errors as Record<string, string>;

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('password.store'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <>
            <Head title="Reset Password — Verbena" />

            <div className="min-h-screen bg-verbena-bg flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
                <div className="w-full max-w-md">
                    <div className="text-center mb-8">
                        <Link href="/" className="font-serif text-3xl text-verbena-text inline-block mb-6">
                            Verbena
                        </Link>
                        <div className="font-mono text-xs uppercase tracking-widest text-verbena-gold mb-2">
                            Reset Password
                        </div>
                        <h1 className="font-serif text-3xl sm:text-4xl text-verbena-text mb-3">
                            Set new password
                        </h1>
                        <p className="text-sm sm:text-base text-verbena-muted">
                            Choose a strong password to secure your account.
                        </p>
                    </div>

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
                                className="w-full border border-verbena-border rounded px-4 py-3 bg-verbena-surface text-verbena-text focus:border-verbena-gold focus:outline-none transition text-sm sm:text-base"
                            />
                            {formErrors.email && <div className="text-red-600 text-xs mt-2">{formErrors.email}</div>}
                        </div>

                        <div>
                            <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">
                                New Password
                            </label>
                            <input
                                type="password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                autoComplete="new-password"
                                autoFocus
                                placeholder="Minimum 8 characters"
                                className="w-full border border-verbena-border rounded px-4 py-3 bg-verbena-surface text-verbena-text focus:border-verbena-gold focus:outline-none transition text-sm sm:text-base"
                            />
                            {formErrors.password && <div className="text-red-600 text-xs mt-2">{formErrors.password}</div>}
                        </div>

                        <div>
                            <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">
                                Confirm Password
                            </label>
                            <input
                                type="password"
                                value={data.password_confirmation}
                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                autoComplete="new-password"
                                placeholder="Repeat password"
                                className="w-full border border-verbena-border rounded px-4 py-3 bg-verbena-surface text-verbena-text focus:border-verbena-gold focus:outline-none transition text-sm sm:text-base"
                            />
                            {formErrors.password_confirmation && <div className="text-red-600 text-xs mt-2">{formErrors.password_confirmation}</div>}
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full bg-verbena-gold text-verbena-dark px-6 py-3 rounded hover:bg-verbena-gold-dark transition font-medium disabled:opacity-50"
                        >
                            {processing ? 'Resetting...' : 'Reset Password'}
                        </button>
                    </form>
                </div>
            </div>
        </>
    );
}