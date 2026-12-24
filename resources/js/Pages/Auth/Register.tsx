import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';
import { Gift } from 'lucide-react';

interface Props {
    ref?: string | null;
    invitation?: string | null;
    invitedEmail?: string | null;
    invitedCompany?: string | null;
}

export default function Register({ ref, invitation, invitedEmail, invitedCompany }: Props) {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: invitedEmail ?? '',
        password: '',
        password_confirmation: '',
        ref: ref ?? '',
        invitation: invitation ?? '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('register'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <GuestLayout>
            <Head title="Register — Verbena" />

            {invitedCompany && (
                <div className="mb-6 p-4 bg-verbena-gold/10 border border-verbena-gold/30 rounded-lg text-sm text-verbena-text">
                    Create your account to join <strong>{invitedCompany}</strong> on Verbena.
                </div>
            )}

            {!invitation && (
                <div className="mb-6 p-4 bg-verbena-cream border border-verbena-border rounded-lg text-sm text-verbena-text">
                    <strong>30 days free</strong> on the Starter plan, no card needed. Pay your first invoice any time before the trial ends.
                </div>
            )}

            {ref && (
                <div className="mb-6 p-4 bg-verbena-cream border border-verbena-gold/40 rounded-lg flex items-start gap-3">
                    <Gift size={18} className="text-verbena-gold mt-0.5 flex-shrink-0" />
                    <div>
                        <div className="font-mono text-xs uppercase tracking-widest text-verbena-gold mb-1">
                            You were referred
                        </div>
                        <p className="text-sm text-verbena-text">
                            Referral code{' '}
                            <strong className="font-mono tracking-wider">{ref}</strong> will be
                            applied automatically.
                        </p>
                    </div>
                </div>
            )}

            <form onSubmit={submit}>
                <div>
                    <InputLabel htmlFor="name" value="Name" />
                    <TextInput
                        id="name"
                        name="name"
                        value={data.name}
                        className="mt-1 block w-full"
                        autoComplete="name"
                        isFocused={true}
                        onChange={(e) => setData('name', e.target.value)}
                        required
                    />
                    <InputError message={errors.name} className="mt-2" />
                </div>

                <div className="mt-4">
                    <InputLabel htmlFor="email" value="Email" />
                    <TextInput
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        className="mt-1 block w-full"
                        autoComplete="username"
                        onChange={(e) => setData('email', e.target.value)}
                        required
                    />
                    <InputError message={errors.email} className="mt-2" />
                </div>

                <div className="mt-4">
                    <InputLabel htmlFor="password" value="Password" />
                    <TextInput
                        id="password"
                        type="password"
                        name="password"
                        value={data.password}
                        className="mt-1 block w-full"
                        autoComplete="new-password"
                        onChange={(e) => setData('password', e.target.value)}
                        required
                    />
                    <InputError message={errors.password} className="mt-2" />
                </div>

                <div className="mt-4">
                    <InputLabel htmlFor="password_confirmation" value="Confirm Password" />
                    <TextInput
                        id="password_confirmation"
                        type="password"
                        name="password_confirmation"
                        value={data.password_confirmation}
                        className="mt-1 block w-full"
                        autoComplete="new-password"
                        onChange={(e) => setData('password_confirmation', e.target.value)}
                        required
                    />
                    <InputError message={errors.password_confirmation} className="mt-2" />
                </div>

                {/* Hidden referral code */}
                <input type="hidden" name="ref" value={data.ref} />
                {invitation && <input type="hidden" name="invitation" value={invitation} />}

                <div className="mt-4 flex items-center justify-end">
                    <Link
                        href={route('login')}
                        className="rounded-md text-sm text-verbena-muted underline hover:text-verbena-gold focus:outline-none"
                    >
                        Already registered?
                    </Link>

                    <PrimaryButton className="ms-4" disabled={processing}>
                        Register
                    </PrimaryButton>
                </div>
            </form>
        </GuestLayout>
    );
}