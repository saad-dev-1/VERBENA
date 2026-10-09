import AppLayout from '@/Layouts/AppLayout';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { Users, UserPlus, Mail, Shield, Trash2, RefreshCw, X, Crown, Loader2, Check } from 'lucide-react';

interface Member {
    id: number;
    email: string;
    name: string | null;
    role: string;
    status: string;
    invited_at: string | null;
    accepted_at: string | null;
    invited_by_name: string | null;
    user_id: number | null;
}

interface Props {
    members: Member[];
    owner: { name: string | null; email: string | null };
    roles: Record<string, string>;
}

export default function Team({ members, owner, roles }: Props) {
    const { flash, errors } = usePage().props as any;
    const [showInvite, setShowInvite] = useState(false);
    const [processing, setProcessing] = useState<number | null>(null);

    const inviteForm = useForm({
        email: '',
        role: 'editor',
    });

    const handleInvite = (e: React.FormEvent) => {
        e.preventDefault();
        inviteForm.post('/team/invite', {
            preserveScroll: true,
            onSuccess: () => {
                inviteForm.reset();
                setShowInvite(false);
            },
        });
    };

    const handleRemove = (id: number, name: string) => {
        if (!confirm(`Remove ${name} from the team?`)) return;
        setProcessing(id);
        router.delete(`/team/${id}`, {
            preserveScroll: true,
            onFinish: () => setProcessing(null),
        });
    };

    const handleCancel = (id: number) => {
        if (!confirm('Cancel this invitation?')) return;
        setProcessing(id);
        router.delete(`/team/${id}/cancel`, {
            preserveScroll: true,
            onFinish: () => setProcessing(null),
        });
    };

    const handleResend = (id: number) => {
        setProcessing(id);
        router.post(`/team/${id}/resend`, {}, {
            preserveScroll: true,
            onFinish: () => setProcessing(null),
        });
    };

    const handleRoleChange = (id: number, role: string) => {
        setProcessing(id);
        router.post(`/team/${id}/role`, { role }, {
            preserveScroll: true,
            onFinish: () => setProcessing(null),
        });
    };

    const statusColors: Record<string, string> = {
        active: 'text-green-600 bg-green-50',
        invited: 'text-amber-600 bg-amber-50',
        removed: 'text-verbena-muted bg-verbena-cream',
    };

    const activeMembers = members.filter((m) => m.status === 'active');
    const pendingInvites = members.filter((m) => m.status === 'invited');

    return (
        <AppLayout header={<h1 className="font-serif text-xl sm:text-2xl text-verbena-text">Team</h1>}>
            <Head title="Team — Verbena" />

            {/* Header */}
            <div className="mb-6 md:mb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                <div>
                    <div className="font-mono text-xs uppercase tracking-[0.25em] text-verbena-gold mb-2">
                        Team Management
                    </div>
                    <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl text-verbena-text mb-2">
                        Who has access.
                    </h2>
                    <p className="text-sm md:text-base text-verbena-muted">
                        {activeMembers.length} active · {pendingInvites.length} pending
                    </p>
                </div>
                <button
                    onClick={() => setShowInvite(!showInvite)}
                    className="inline-flex items-center justify-center gap-2 bg-verbena-gold text-verbena-dark px-5 py-2.5 rounded-md hover:bg-verbena-gold-dark transition text-sm font-medium"
                >
                    <UserPlus size={16} />
                    Invite Member
                </button>
            </div>

            {/* Flash */}
            {flash?.success && (
                <div className="mb-5 md:mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm flex items-center gap-2">
                    <Check size={16} />
                    {flash.success}
                </div>
            )}

            {/* Invite Form */}
            {showInvite && (
                <div className="bg-white border border-verbena-border rounded-lg p-5 md:p-6 mb-5 md:mb-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-serif text-xl text-verbena-text">Invite Team Member</h3>
                        <button
                            onClick={() => setShowInvite(false)}
                            className="text-verbena-muted hover:text-verbena-text transition"
                        >
                            <X size={18} />
                        </button>
                    </div>

                    <form onSubmit={handleInvite} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="md:col-span-2">
                                <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">
                                    Email Address
                                </label>
                                <input
                                    type="email"
                                    value={inviteForm.data.email}
                                    onChange={(e) => inviteForm.setData('email', e.target.value)}
                                    placeholder="teammate@example.com"
                                    className="w-full border border-verbena-border rounded-md px-4 py-3 bg-verbena-bg text-verbena-text focus:border-verbena-gold focus:outline-none transition text-sm"
                                />
                            </div>
                            <div>
                                <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">
                                    Role
                                </label>
                                <select
                                    value={inviteForm.data.role}
                                    onChange={(e) => inviteForm.setData('role', e.target.value)}
                                    className="w-full border border-verbena-border rounded-md px-4 py-3 bg-verbena-bg text-verbena-text focus:border-verbena-gold focus:outline-none transition text-sm"
                                >
                                    <option value="admin">Admin</option>
                                    <option value="editor">Editor</option>
                                    <option value="viewer">Viewer</option>
                                </select>
                            </div>
                        </div>

                        {inviteForm.errors.email && (
                            <div className="text-red-600 text-xs">{inviteForm.errors.email}</div>
                        )}

                        <div className="flex items-center gap-3">
                            <button
                                type="submit"
                                disabled={inviteForm.processing}
                                className="inline-flex items-center gap-2 bg-verbena-gold text-verbena-dark px-6 py-2.5 rounded-md hover:bg-verbena-gold-dark transition text-sm font-medium disabled:opacity-50"
                            >
                                {inviteForm.processing ? <Loader2 size={14} className="animate-spin" /> : <UserPlus size={14} />}
                                Send Invitation
                            </button>
                            <div className="text-xs text-verbena-muted">
                                They'll receive an email with a link to join.
                            </div>
                        </div>
                    </form>
                </div>
            )}

            {/* Owner Card */}
            <div className="bg-verbena-dark text-verbena-cream rounded-lg p-5 md:p-6 mb-5 md:mb-6">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-verbena-gold text-verbena-dark flex items-center justify-center flex-shrink-0">
                        <Crown size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-base truncate">{owner.name}</span>
                            <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-verbena-gold text-verbena-dark font-semibold">
                                Owner
                            </span>
                        </div>
                        <div className="text-sm text-verbena-cream/60 truncate">{owner.email}</div>
                    </div>
                </div>
            </div>

            {/* Active Members */}
            <div className="bg-white border border-verbena-border rounded-lg mb-5 md:mb-6">
                <div className="p-4 md:p-5 border-b border-verbena-border">
                    <h3 className="font-serif text-lg md:text-xl text-verbena-text">Active Members</h3>
                    <p className="text-xs text-verbena-muted mt-1">Team members with account access</p>
                </div>

                {activeMembers.length > 0 ? (
                    <div className="divide-y divide-verbena-border">
                        {activeMembers.map((member) => (
                            <div key={member.id} className="p-4 md:p-5 flex flex-col md:flex-row md:items-center gap-3">
                                <div className="flex items-center gap-3 flex-1 min-w-0">
                                    <div className="w-10 h-10 rounded-full bg-verbena-cream text-verbena-text flex items-center justify-center font-serif text-sm flex-shrink-0">
                                        {(member.name || member.email)[0].toUpperCase()}
                                    </div>
                                    <div className="min-w-0">
                                        <div className="font-medium text-verbena-text text-sm truncate">
                                            {member.name || 'Unknown'}
                                        </div>
                                        <div className="text-xs text-verbena-muted truncate">{member.email}</div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 md:gap-3">
                                    <select
                                        value={member.role}
                                        onChange={(e) => handleRoleChange(member.id, e.target.value)}
                                        disabled={processing === member.id}
                                        className="text-xs border border-verbena-border rounded px-2 py-1.5 bg-verbena-bg text-verbena-text focus:border-verbena-gold focus:outline-none disabled:opacity-50"
                                    >
                                        <option value="admin">Admin</option>
                                        <option value="editor">Editor</option>
                                        <option value="viewer">Viewer</option>
                                    </select>

                                    <button
                                        onClick={() => handleRemove(member.id, member.name || member.email)}
                                        disabled={processing === member.id}
                                        className="p-2 text-red-600 hover:bg-red-50 rounded transition disabled:opacity-50"
                                        title="Remove"
                                    >
                                        {processing === member.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="p-8 text-center text-sm text-verbena-muted">
                        No active team members yet.
                    </div>
                )}
            </div>

            {/* Pending Invitations */}
            {pendingInvites.length > 0 && (
                <div className="bg-white border border-verbena-border rounded-lg">
                    <div className="p-4 md:p-5 border-b border-verbena-border">
                        <h3 className="font-serif text-lg md:text-xl text-verbena-text">Pending Invitations</h3>
                        <p className="text-xs text-verbena-muted mt-1">Waiting for them to accept</p>
                    </div>

                    <div className="divide-y divide-verbena-border">
                        {pendingInvites.map((invite) => (
                            <div key={invite.id} className="p-4 md:p-5 flex flex-col md:flex-row md:items-center gap-3">
                                <div className="flex items-center gap-3 flex-1 min-w-0">
                                    <div className="w-10 h-10 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0">
                                        <Mail size={16} />
                                    </div>
                                    <div className="min-w-0">
                                        <div className="font-medium text-verbena-text text-sm truncate">{invite.email}</div>
                                        <div className="text-xs text-verbena-muted">
                                            Invited as {invite.role} · {invite.invited_at ? new Date(invite.invited_at).toLocaleDateString() : ''}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 md:gap-3">
                                    <span className="text-xs px-2 py-1 rounded font-medium bg-amber-50 text-amber-600">
                                        Pending
                                    </span>
                                    <button
                                        onClick={() => handleResend(invite.id)}
                                        disabled={processing === invite.id}
                                        className="p-2 text-verbena-gold hover:bg-verbena-cream rounded transition disabled:opacity-50"
                                        title="Resend"
                                    >
                                        {processing === invite.id ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
                                    </button>
                                    <button
                                        onClick={() => handleCancel(invite.id)}
                                        disabled={processing === invite.id}
                                        className="p-2 text-red-600 hover:bg-red-50 rounded transition disabled:opacity-50"
                                        title="Cancel"
                                    >
                                        <X size={14} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </AppLayout>
    );
}