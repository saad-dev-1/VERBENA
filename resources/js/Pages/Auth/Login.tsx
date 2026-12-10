import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler, useState } from 'react';
import { trackLogin } from '@/lib/analytics';
import { PageProps } from '@/types';

interface LoginForm {
    email: string;
    password: string;
    remember: boolean;
}

interface Props {
    status?: string;
    canResetPassword: boolean;
}

export default function Login({ status, canResetPassword }: Props) {
    const { data, setData, post, processing, errors, reset } = useForm<LoginForm>({
        email: '',
        password: '',
        remember: false,
    });

    const formErrors = errors as Record<string, string>;

    const { demo, flash } = usePage<PageProps>().props;
    const [demoLoading, setDemoLoading] = useState<'client' | 'admin' | null>(null);

    const tryDemo = (who: 'client' | 'admin') => {
        setDemoLoading(who);
        router.post(route(`demo.${who}`), {}, { onFinish: () => setDemoLoading(null) });
    };

        const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('login'), {
            onSuccess: () => trackLogin('email'),
            onFinish: () => reset('password'),
        });
    };

    return (
        <>
            <Head title="Log in — Verbena" />

            <div className="min-h-screen bg-verbena-bg flex flex-col lg:flex-row">
                {/* Left side - Brand (hidden on mobile) */}
                <div className="hidden lg:flex lg:w-1/2 bg-verbena-dark text-verbena-cream p-12 flex-col justify-between">
                    <Link href="/" className="font-serif text-3xl">
                        Verbena
                    </Link>
                    <div className="max-w-md">
                        <div className="font-mono text-xs uppercase tracking-widest text-verbena-gold mb-4">
                            Welcome Back
                        </div>
                        <h1 className="font-serif text-5xl xl:text-6xl leading-none mb-6">
                            Words that work.
                        </h1>
                        <p className="text-lg text-verbena-cream/70 leading-relaxed">
                            Log in to manage your content, review AI-generated pieces, and track performance.
                        </p>
                    </div>
                    <div className="text-sm text-verbena-cream/40 font-mono">
                        © {new Date().getFullYear()} Verbena
                    </div>
                </div>

                {/* Right side - Form */}
                <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
                    <div className="w-full max-w-md">
                        {/* Mobile brand */}
                        <div className="lg:hidden text-center mb-8">
                            <Link href="/" className="font-serif text-3xl text-verbena-text">
                                Verbena
                            </Link>
                        </div>

                        <div className="mb-8">
                            <div className="font-mono text-xs uppercase tracking-widest text-verbena-gold mb-2">
                                Welcome Back
                            </div>
                            <h2 className="font-serif text-3xl sm:text-4xl text-verbena-text mb-2">
                                Log in
                            </h2>
                            <p className="text-sm sm:text-base text-verbena-muted">
                                Enter your credentials to access your dashboard.
                            </p>
                        </div>

                        {flash?.error && (
                            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                                {flash.error}
                            </div>
                        )}

                        {demo?.enabled && (
                            <div className="mb-8 p-4 sm:p-5 rounded-lg border border-verbena-gold/40 bg-verbena-cream">
                                <div className="font-mono text-xs uppercase tracking-widest text-verbena-gold mb-1">Live demo</div>
                                <p className="text-sm text-verbena-muted mb-4">
                                    Look around with sample data. The client demo can ask the AI for real drafts; nothing else is saved.
                                </p>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    <button
                                        type="button"
                                        onClick={() => tryDemo('client')}
                                        disabled={demoLoading !== null}
                                        className="bg-verbena-dark text-verbena-cream px-4 py-2.5 rounded text-sm hover:opacity-90 transition disabled:opacity-50"
                                    >
                                        {demoLoading === 'client' ? 'Opening…' : 'Try the client demo'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => tryDemo('admin')}
                                        disabled={demoLoading !== null}
                                        className="border border-verbena-dark text-verbena-text px-4 py-2.5 rounded text-sm hover:bg-verbena-dark hover:text-verbena-cream transition disabled:opacity-50"
                                    >
                                        {demoLoading === 'admin' ? 'Opening…' : 'Try the admin demo'}
                                    </button>
                                </div>
                            </div>
                        )}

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

                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted">
                                        Password
                                    </label>
                                    {canResetPassword && (
                                        <Link
                                            href={route('password.request')}
                                            className="text-xs text-verbena-gold hover:text-verbena-gold-dark transition"
                                        >
                                            Forgot?
                                        </Link>
                                    )}
                                </div>
                                <input
                                    type="password"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    autoComplete="current-password"
                                    placeholder="••••••••"
                                    className="w-full border border-verbena-border rounded px-4 py-3 bg-verbena-surface text-verbena-text focus:border-verbena-gold focus:outline-none transition text-sm sm:text-base"
                                />
                                {formErrors.password && <div className="text-red-600 text-xs mt-2">{formErrors.password}</div>}
                            </div>

                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={data.remember}
                                    onChange={(e) => setData('remember', e.target.checked)}
                                    className="w-4 h-4 accent-verbena-gold"
                                />
                                <span className="text-sm text-verbena-muted">Remember me</span>
                            </label>

                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full bg-verbena-gold text-verbena-dark px-6 py-3 rounded hover:bg-verbena-gold-dark transition font-medium text-sm sm:text-base disabled:opacity-50"
                            >
                                {processing ? 'Logging in...' : 'Log in'}
                            </button>
                        </form>

                        {demo?.registration !== false && (
                            <div className="mt-8 text-center text-sm text-verbena-muted">
                                Don't have an account?{' '}
                                <Link href={route('register')} className="text-verbena-gold hover:text-verbena-gold-dark transition font-medium">
                                    Sign up
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}