import AppLayout from '@/Layouts/AppLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { useState } from 'react';
import { Check, Upload, Trash2, FileText, Plus, X, Lock } from 'lucide-react';
import { usePermissions } from '@/hooks/usePermissions';

interface Client {
    id: number;
    company_name: string;
    website: string | null;
    brand_tone: string;
    brand_keywords: string | null;
    brand_avoid_words: string | null;
    company_description: string | null;
    logo_path: string | null;
    style_guide_path: string | null;
    brand_colors: string[] | null;
}

interface NotificationPrefs {
    new_content_ready: boolean;
    monthly_reports: boolean;
    weekly_digest: boolean;
    product_updates: boolean;
    marketing_emails: boolean;
    renewal_reminders: boolean;
}

interface Props {
    client: Client | null;
    notificationPreferences: NotificationPrefs;
}

export default function Settings({ client, notificationPreferences }: Props) {
    const { user, permissions } = usePermissions();
    const [activeTab, setActiveTab] = useState('profile');

    const canManageBrand = permissions.canManageBrand;
    const canManageProfile = permissions.canManageClientProfile;

    const tabs = [
        { key: 'profile', label: 'Profile' },
        { key: 'password', label: 'Password' },
        { key: 'brand', label: 'Brand Voice' },
        { key: 'notifications', label: 'Notifications' },
    ];

    const profileForm = useForm({
        name: user?.name || '',
        email: user?.email || '',
        company_name: client?.company_name || '',
        website: client?.website || '',
        current_password: '',
    });

    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const brandForm = useForm({
        brand_tone: client?.brand_tone || 'Professional',
        brand_keywords: client?.brand_keywords || '',
        brand_avoid_words: client?.brand_avoid_words || '',
        company_description: client?.company_description || '',
    });

    const notificationsForm = useForm<NotificationPrefs>({
        new_content_ready: notificationPreferences.new_content_ready,
        monthly_reports: notificationPreferences.monthly_reports,
        weekly_digest: notificationPreferences.weekly_digest,
        product_updates: notificationPreferences.product_updates,
        marketing_emails: notificationPreferences.marketing_emails,
        renewal_reminders: notificationPreferences.renewal_reminders,
    });

    const logoForm = useForm({ logo: null as File | null });
    const styleGuideForm = useForm({ style_guide: null as File | null });
    const colorsForm = useForm({
        brand_colors: (client?.brand_colors || []) as string[],
    });

    const handleProfileSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        profileForm.post('/settings/profile', { preserveScroll: true, onSuccess: () => profileForm.reset('current_password') });
    };

    const handlePasswordSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        passwordForm.post('/settings/password', {
            preserveScroll: true,
            onSuccess: () => passwordForm.reset(),
        });
    };

    const handleBrandSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!canManageBrand) return;
        brandForm.post('/settings/brand', { preserveScroll: true });
    };

    const handleNotificationsSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        notificationsForm.post('/settings/notifications', { preserveScroll: true });
    };

    const handleLogoUpload = (e: React.FormEvent) => {
        e.preventDefault();
        if (!canManageBrand || !logoForm.data.logo) return;
        logoForm.post('/settings/logo', {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => logoForm.reset(),
        });
    };

    const handleStyleGuideUpload = (e: React.FormEvent) => {
        e.preventDefault();
        if (!canManageBrand || !styleGuideForm.data.style_guide) return;
        styleGuideForm.post('/settings/style-guide', {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => styleGuideForm.reset(),
        });
    };

    const handleColorsSave = (e: React.FormEvent) => {
        e.preventDefault();
        if (!canManageBrand) return;
        colorsForm.post('/settings/brand-colors', { preserveScroll: true });
    };

    const addColor = (color: string) => {
        if (!canManageBrand) return;
        if (colorsForm.data.brand_colors.length >= 8) return;
        colorsForm.setData('brand_colors', [...colorsForm.data.brand_colors, color]);
    };

    const removeColor = (index: number) => {
        if (!canManageBrand) return;
        colorsForm.setData(
            'brand_colors',
            colorsForm.data.brand_colors.filter((_, i) => i !== index)
        );
    };

    const updateColor = (index: number, color: string) => {
        if (!canManageBrand) return;
        const updated = [...colorsForm.data.brand_colors];
        updated[index] = color;
        colorsForm.setData('brand_colors', updated);
    };

    const notificationItems = [
        { key: 'new_content_ready' as const, label: 'New content ready for review', desc: 'When a new draft is ready' },
        { key: 'monthly_reports' as const, label: 'Monthly performance reports', desc: 'On the 1st of every month' },
        { key: 'renewal_reminders' as const, label: 'Subscription renewal reminders', desc: '3 days before your renewal date' },
        { key: 'weekly_digest' as const, label: 'Weekly content digest', desc: 'Every Monday morning' },
        { key: 'product_updates' as const, label: 'Product updates', desc: 'New features and improvements' },
        { key: 'marketing_emails' as const, label: 'Marketing emails', desc: 'Tips, guides, and case studies' },
    ];

    return (
        <AppLayout header={<h1 className="font-serif text-xl sm:text-2xl text-verbena-text">Settings</h1>}>
            <Head title="Settings — Verbena" />

            <div className="mb-6 md:mb-8">
                <div className="font-mono text-xs uppercase tracking-[0.25em] text-verbena-gold mb-2">Account</div>
                <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl text-verbena-text mb-2">Your settings.</h2>
                <p className="text-sm md:text-base text-verbena-muted">Manage your profile, password, and brand voice.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 md:gap-8">
                <div className="lg:col-span-1">
                    <nav className="flex lg:flex-col gap-2 overflow-x-auto pb-2 lg:pb-0">
                        {tabs.map((tab) => (
                            <button
                                key={tab.key}
                                onClick={() => setActiveTab(tab.key)}
                                className={`flex-shrink-0 text-left px-4 py-3 rounded-md transition-all duration-200 text-sm whitespace-nowrap ${
                                    activeTab === tab.key
                                        ? 'bg-verbena-dark text-verbena-cream'
                                        : 'text-verbena-muted hover:bg-verbena-surface hover:text-verbena-text border border-verbena-border lg:border-0'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </nav>
                </div>

                <div className="lg:col-span-3">
                    {/* Profile */}
                    {activeTab === 'profile' && (
                        <div className="bg-verbena-surface border border-verbena-border rounded-lg p-5 md:p-8">
                            <h3 className="font-serif text-xl md:text-2xl text-verbena-text mb-5 md:mb-6">Profile Information</h3>

                            {!canManageProfile && (
                                <div className="mb-5 p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs md:text-sm text-amber-800 flex items-start gap-2">
                                    <Lock size={14} className="mt-0.5 flex-shrink-0" />
                                    <span>Company name and website can only be changed by the account owner or an admin.</span>
                                </div>
                            )}

                            <form onSubmit={handleProfileSubmit} className="space-y-5 md:space-y-6">
                                <div>
                                    <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">Name</label>
                                    <input
                                        type="text"
                                        value={profileForm.data.name}
                                        onChange={(e) => profileForm.setData('name', e.target.value)}
                                        className="w-full border border-verbena-border rounded-md px-4 py-3 bg-verbena-bg text-verbena-text focus:border-verbena-gold focus:outline-none transition text-sm md:text-base"
                                    />
                                    {profileForm.errors.name && <div className="text-red-600 text-xs mt-2">{profileForm.errors.name}</div>}
                                </div>
                                <div>
                                    <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">Email</label>
                                    <input
                                        type="email"
                                        value={profileForm.data.email}
                                        onChange={(e) => profileForm.setData('email', e.target.value)}
                                        className="w-full border border-verbena-border rounded-md px-4 py-3 bg-verbena-bg text-verbena-text focus:border-verbena-gold focus:outline-none transition text-sm md:text-base"
                                    />
                                    {profileForm.errors.email && <div className="text-red-600 text-xs mt-2">{profileForm.errors.email}</div>}
                                </div>
                                {profileForm.data.email !== user?.email && (
                                    <div>
                                        <label htmlFor="profile-current-password" className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">Current password</label>
                                        <input
                                            id="profile-current-password"
                                            type="password"
                                            autoComplete="current-password"
                                            value={profileForm.data.current_password}
                                            onChange={(e) => profileForm.setData('current_password', e.target.value)}
                                            className="w-full border border-verbena-border rounded-md px-4 py-3 bg-verbena-bg text-verbena-text focus:border-verbena-gold focus:outline-none transition text-sm md:text-base"
                                        />
                                        <div className="text-verbena-muted text-xs mt-2">Needed to change your email.</div>
                                        {profileForm.errors.current_password && <div className="text-red-600 text-xs mt-2">{profileForm.errors.current_password}</div>}
                                    </div>
                                )}
                                <div>
                                    <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">Company</label>
                                    <input
                                        type="text"
                                        value={profileForm.data.company_name}
                                        onChange={(e) => profileForm.setData('company_name', e.target.value)}
                                        disabled={!canManageProfile}
                                        className="w-full border border-verbena-border rounded-md px-4 py-3 bg-verbena-bg text-verbena-text focus:border-verbena-gold focus:outline-none transition text-sm md:text-base disabled:opacity-60 disabled:cursor-not-allowed"
                                    />
                                </div>
                                <div>
                                    <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">Website</label>
                                    <input
                                        type="url"
                                        value={profileForm.data.website}
                                        onChange={(e) => profileForm.setData('website', e.target.value)}
                                        disabled={!canManageProfile}
                                        placeholder="https://example.com"
                                        className="w-full border border-verbena-border rounded-md px-4 py-3 bg-verbena-bg text-verbena-text focus:border-verbena-gold focus:outline-none transition text-sm md:text-base disabled:opacity-60 disabled:cursor-not-allowed"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={profileForm.processing}
                                    className="bg-verbena-gold text-verbena-dark px-6 py-3 rounded-md hover:bg-verbena-gold-dark transition disabled:opacity-50 text-sm md:text-base font-medium"
                                >
                                    {profileForm.processing ? 'Saving...' : 'Save Changes'}
                                </button>
                            </form>
                        </div>
                    )}

                    {/* Password */}
                    {activeTab === 'password' && (
                        <div className="bg-verbena-surface border border-verbena-border rounded-lg p-5 md:p-8">
                            <h3 className="font-serif text-xl md:text-2xl text-verbena-text mb-5 md:mb-6">Change Password</h3>
                            <form onSubmit={handlePasswordSubmit} className="space-y-5 md:space-y-6">
                                <div>
                                    <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">Current Password</label>
                                    <input
                                        type="password"
                                        value={passwordForm.data.current_password}
                                        onChange={(e) => passwordForm.setData('current_password', e.target.value)}
                                        className="w-full border border-verbena-border rounded-md px-4 py-3 bg-verbena-bg text-verbena-text focus:border-verbena-gold focus:outline-none transition text-sm md:text-base"
                                    />
                                    {passwordForm.errors.current_password && <div className="text-red-600 text-xs mt-2">{passwordForm.errors.current_password}</div>}
                                </div>
                                <div>
                                    <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">New Password</label>
                                    <input
                                        type="password"
                                        value={passwordForm.data.password}
                                        onChange={(e) => passwordForm.setData('password', e.target.value)}
                                        className="w-full border border-verbena-border rounded-md px-4 py-3 bg-verbena-bg text-verbena-text focus:border-verbena-gold focus:outline-none transition text-sm md:text-base"
                                    />
                                    {passwordForm.errors.password && <div className="text-red-600 text-xs mt-2">{passwordForm.errors.password}</div>}
                                </div>
                                <div>
                                    <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">Confirm New Password</label>
                                    <input
                                        type="password"
                                        value={passwordForm.data.password_confirmation}
                                        onChange={(e) => passwordForm.setData('password_confirmation', e.target.value)}
                                        className="w-full border border-verbena-border rounded-md px-4 py-3 bg-verbena-bg text-verbena-text focus:border-verbena-gold focus:outline-none transition text-sm md:text-base"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={passwordForm.processing}
                                    className="bg-verbena-gold text-verbena-dark px-6 py-3 rounded-md hover:bg-verbena-gold-dark transition disabled:opacity-50 text-sm md:text-base font-medium"
                                >
                                    {passwordForm.processing ? 'Updating...' : 'Update Password'}
                                </button>
                            </form>
                        </div>
                    )}

                    {/* Brand */}
                    {activeTab === 'brand' && (
                        <div className="bg-verbena-surface border border-verbena-border rounded-lg p-5 md:p-8">
                            <h3 className="font-serif text-xl md:text-2xl text-verbena-text mb-2">Brand Voice</h3>
                            <p className="text-xs md:text-sm text-verbena-muted mb-5 md:mb-6">
                                This information helps our AI writers match your brand voice.
                            </p>

                            {!canManageBrand && (
                                <div className="mb-5 md:mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-3">
                                    <Lock size={16} className="text-amber-600 mt-0.5 flex-shrink-0" />
                                    <div className="text-sm">
                                        <div className="font-medium text-amber-900 mb-1">Read-only</div>
                                        <div className="text-amber-700 text-xs md:text-sm">
                                            Only the account owner or an admin can edit brand voice, logo, style guide, and brand colors. Contact your team admin to make changes.
                                        </div>
                                    </div>
                                </div>
                            )}

                            <form onSubmit={handleBrandSubmit} className="space-y-5 md:space-y-6">
                                <div>
                                    <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">Tone</label>
                                    <select
                                        value={brandForm.data.brand_tone}
                                        onChange={(e) => brandForm.setData('brand_tone', e.target.value)}
                                        disabled={!canManageBrand}
                                        className="w-full border border-verbena-border rounded-md px-4 py-3 bg-verbena-bg text-verbena-text focus:border-verbena-gold focus:outline-none transition text-sm md:text-base disabled:opacity-60 disabled:cursor-not-allowed"
                                    >
                                        <option>Professional</option>
                                        <option>Casual</option>
                                        <option>Friendly</option>
                                        <option>Authoritative</option>
                                        <option>Conversational</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">Target Keywords</label>
                                    <input
                                        type="text"
                                        value={brandForm.data.brand_keywords}
                                        onChange={(e) => brandForm.setData('brand_keywords', e.target.value)}
                                        disabled={!canManageBrand}
                                        placeholder="SaaS, productivity, workflow automation"
                                        className="w-full border border-verbena-border rounded-md px-4 py-3 bg-verbena-bg text-verbena-text focus:border-verbena-gold focus:outline-none transition text-sm md:text-base disabled:opacity-60 disabled:cursor-not-allowed"
                                    />
                                    <div className="text-xs text-verbena-muted mt-1">Comma separated</div>
                                </div>
                                <div>
                                    <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">Words to Avoid</label>
                                    <input
                                        type="text"
                                        value={brandForm.data.brand_avoid_words}
                                        onChange={(e) => brandForm.setData('brand_avoid_words', e.target.value)}
                                        disabled={!canManageBrand}
                                        placeholder="cheap, basic, simple"
                                        className="w-full border border-verbena-border rounded-md px-4 py-3 bg-verbena-bg text-verbena-text focus:border-verbena-gold focus:outline-none transition text-sm md:text-base disabled:opacity-60 disabled:cursor-not-allowed"
                                    />
                                </div>
                                <div>
                                    <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">Company Description</label>
                                    <textarea
                                        rows={4}
                                        value={brandForm.data.company_description}
                                        onChange={(e) => brandForm.setData('company_description', e.target.value)}
                                        disabled={!canManageBrand}
                                        className="w-full border border-verbena-border rounded-md px-4 py-3 bg-verbena-bg text-verbena-text focus:border-verbena-gold focus:outline-none transition resize-none text-sm md:text-base disabled:opacity-60 disabled:cursor-not-allowed"
                                    />
                                </div>
                                {canManageBrand && (
                                    <button
                                        type="submit"
                                        disabled={brandForm.processing}
                                        className="bg-verbena-gold text-verbena-dark px-6 py-3 rounded-md hover:bg-verbena-gold-dark transition disabled:opacity-50 text-sm md:text-base font-medium"
                                    >
                                        {brandForm.processing ? 'Saving...' : 'Save Brand Voice'}
                                    </button>
                                )}
                            </form>

                            {/* Logo */}
                            <div className="mt-8 pt-8 border-t border-verbena-border">
                                <h4 className="font-serif text-lg text-verbena-text mb-1">Brand Logo</h4>
                                <p className="text-xs text-verbena-muted mb-4">Upload your logo. PNG, JPG or WebP. Max 5 MB.</p>

                                {client?.logo_path ? (
                                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 bg-verbena-cream border border-verbena-border rounded-md">
                                        <div className="w-20 h-20 bg-white border border-verbena-border rounded flex items-center justify-center overflow-hidden flex-shrink-0">
                                            <img src={`/files/logo?v=${encodeURIComponent(client.logo_path)}`} alt="Brand logo" className="w-full h-full object-contain" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-sm font-medium text-verbena-text">Logo uploaded</div>
                                            <div className="text-xs text-verbena-muted">Used by AI writers</div>
                                        </div>
                                        {canManageBrand && (
                                            <button
                                                onClick={() => {
                                                    if (confirm('Remove logo?')) {
                                                        router.delete('/settings/logo', { preserveScroll: true });
                                                    }
                                                }}
                                                className="inline-flex items-center gap-1.5 text-red-600 hover:text-red-700 text-xs font-medium"
                                            >
                                                <Trash2 size={14} />
                                                Remove
                                            </button>
                                        )}
                                    </div>
                                ) : canManageBrand ? (
                                    <form onSubmit={handleLogoUpload}>
                                        <label className="flex flex-col items-center justify-center gap-2 p-8 border-2 border-dashed border-verbena-border rounded-md hover:border-verbena-gold cursor-pointer transition bg-verbena-bg">
                                            <Upload size={24} className="text-verbena-muted" />
                                            <div className="text-sm text-verbena-text font-medium">
                                                {logoForm.data.logo ? logoForm.data.logo.name : 'Upload your logo'}
                                            </div>
                                            <div className="text-xs text-verbena-muted">PNG · JPG · WebP</div>
                                            <input
                                                type="file"
                                                onChange={(e) => logoForm.setData('logo', e.target.files?.[0] || null)}
                                                className="hidden"
                                                accept=".png,.jpg,.jpeg,.webp"
                                            />
                                        </label>
                                        {logoForm.data.logo && (
                                            <button
                                                type="submit"
                                                disabled={logoForm.processing}
                                                className="mt-3 bg-verbena-gold text-verbena-dark px-6 py-2.5 rounded-md hover:bg-verbena-gold-dark transition disabled:opacity-50 text-sm font-medium"
                                            >
                                                {logoForm.processing ? 'Uploading...' : 'Upload Logo'}
                                            </button>
                                        )}
                                    </form>
                                ) : (
                                    <div className="text-sm text-verbena-muted italic p-4 bg-verbena-bg rounded-md">No logo uploaded.</div>
                                )}
                            </div>

                            {/* Style Guide */}
                            <div className="mt-8 pt-8 border-t border-verbena-border">
                                <h4 className="font-serif text-lg text-verbena-text mb-1">Style Guide</h4>
                                <p className="text-xs text-verbena-muted mb-4">Upload your brand style guide (PDF or plain text). The AI writer reads it for every piece. Max 10 MB.</p>

                                {client?.style_guide_path ? (
                                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 bg-verbena-cream border border-verbena-border rounded-md">
                                        <div className="w-12 h-12 bg-white border border-verbena-border rounded flex items-center justify-center flex-shrink-0">
                                            <FileText size={20} className="text-verbena-gold" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-sm font-medium text-verbena-text">Style guide uploaded</div>
                                            <a
                                                href="/files/style-guide"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-xs text-verbena-gold hover:text-verbena-gold-dark"
                                            >
                                                View file →
                                            </a>
                                        </div>
                                        {canManageBrand && (
                                            <button
                                                onClick={() => {
                                                    if (confirm('Remove style guide?')) {
                                                        router.delete('/settings/style-guide', { preserveScroll: true });
                                                    }
                                                }}
                                                className="inline-flex items-center gap-1.5 text-red-600 hover:text-red-700 text-xs font-medium"
                                            >
                                                <Trash2 size={14} />
                                                Remove
                                            </button>
                                        )}
                                    </div>
                                ) : canManageBrand ? (
                                    <form onSubmit={handleStyleGuideUpload}>
                                        <label className="flex flex-col items-center justify-center gap-2 p-8 border-2 border-dashed border-verbena-border rounded-md hover:border-verbena-gold cursor-pointer transition bg-verbena-bg">
                                            <FileText size={24} className="text-verbena-muted" />
                                            <div className="text-sm text-verbena-text font-medium">
                                                {styleGuideForm.data.style_guide ? styleGuideForm.data.style_guide.name : 'Upload style guide'}
                                            </div>
                                            <div className="text-xs text-verbena-muted">PDF · TXT · MD</div>
                                            <input
                                                type="file"
                                                onChange={(e) => styleGuideForm.setData('style_guide', e.target.files?.[0] || null)}
                                                className="hidden"
                                                accept=".pdf,.txt,.md"
                                            />
                                        </label>
                                        {styleGuideForm.data.style_guide && (
                                            <button
                                                type="submit"
                                                disabled={styleGuideForm.processing}
                                                className="mt-3 bg-verbena-gold text-verbena-dark px-6 py-2.5 rounded-md hover:bg-verbena-gold-dark transition disabled:opacity-50 text-sm font-medium"
                                            >
                                                {styleGuideForm.processing ? 'Uploading...' : 'Upload Style Guide'}
                                            </button>
                                        )}
                                    </form>
                                ) : (
                                    <div className="text-sm text-verbena-muted italic p-4 bg-verbena-bg rounded-md">No style guide uploaded.</div>
                                )}
                            </div>

                            {/* Brand Colors */}
                            <div className="mt-8 pt-8 border-t border-verbena-border">
                                <h4 className="font-serif text-lg text-verbena-text mb-1">Brand Colors</h4>
                                <p className="text-xs text-verbena-muted mb-4">
                                    Add up to 8 brand colors (hex codes). Used for brand-consistent content.
                                </p>

                                {colorsForm.data.brand_colors.length > 0 ? (
                                    <div className="space-y-3 mb-4">
                                        {colorsForm.data.brand_colors.map((color, index) => (
                                            <div key={index} className="flex items-center gap-3">
                                                <input
                                                    type="color"
                                                    value={color}
                                                    onChange={(e) => updateColor(index, e.target.value)}
                                                    disabled={!canManageBrand}
                                                    className="w-12 h-10 rounded border border-verbena-border cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                                                />
                                                <input
                                                    type="text"
                                                    value={color}
                                                    onChange={(e) => updateColor(index, e.target.value)}
                                                    disabled={!canManageBrand}
                                                    pattern="^#[0-9A-Fa-f]{6}$"
                                                    className="flex-1 border border-verbena-border rounded-md px-3 py-2 bg-verbena-bg text-verbena-text font-mono text-sm focus:border-verbena-gold focus:outline-none transition disabled:opacity-60 disabled:cursor-not-allowed"
                                                />
                                                {canManageBrand && (
                                                    <button
                                                        type="button"
                                                        onClick={() => removeColor(index)}
                                                        className="w-10 h-10 flex items-center justify-center text-red-600 hover:bg-red-50 rounded transition"
                                                    >
                                                        <X size={16} />
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                        {canManageBrand && (
                                            <button
                                                type="submit"
                                                disabled={colorsForm.processing}
                                                onClick={handleColorsSave}
                                                className="bg-verbena-gold text-verbena-dark px-6 py-3 rounded-md hover:bg-verbena-gold-dark transition disabled:opacity-50 text-sm font-medium"
                                            >
                                                {colorsForm.processing ? 'Saving...' : 'Save Colors'}
                                            </button>
                                        )}
                                    </div>
                                ) : (
                                    <div className="text-sm text-verbena-muted italic p-4 bg-verbena-bg rounded-md">No brand colors added yet.</div>
                                )}

                                {canManageBrand && colorsForm.data.brand_colors.length < 8 && (
                                    <button
                                        type="button"
                                        onClick={() => addColor('#B8925A')}
                                        className="inline-flex items-center gap-1.5 text-verbena-gold hover:text-verbena-gold-dark transition text-sm font-medium"
                                    >
                                        <Plus size={16} />
                                        Add Color
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Notifications */}
                    {activeTab === 'notifications' && (
                        <div className="bg-verbena-surface border border-verbena-border rounded-lg p-5 md:p-8">
                            <h3 className="font-serif text-xl md:text-2xl text-verbena-text mb-2">Email Notifications</h3>
                            <p className="text-xs md:text-sm text-verbena-muted mb-5 md:mb-6">Choose which emails you want to receive.</p>

                            <form onSubmit={handleNotificationsSubmit}>
                                <div className="space-y-3 md:space-y-4 mb-6">
                                    {notificationItems.map((item) => (
                                        <label
                                            key={item.key}
                                            className="flex items-start gap-3 md:gap-4 p-4 border border-verbena-border rounded-md hover:border-verbena-gold/50 transition cursor-pointer"
                                        >
                                            <input
                                                type="checkbox"
                                                checked={notificationsForm.data[item.key]}
                                                onChange={(e) => notificationsForm.setData(item.key, e.target.checked)}
                                                className="mt-1 w-5 h-5 accent-verbena-gold flex-shrink-0 cursor-pointer"
                                            />
                                            <div className="min-w-0">
                                                <div className="font-medium text-verbena-text text-sm md:text-base">{item.label}</div>
                                                <div className="text-xs md:text-sm text-verbena-muted">{item.desc}</div>
                                            </div>
                                        </label>
                                    ))}
                                </div>

                                <button
                                    type="submit"
                                    disabled={notificationsForm.processing}
                                    className="bg-verbena-gold text-verbena-dark px-6 py-3 rounded-md hover:bg-verbena-gold-dark transition disabled:opacity-50 text-sm md:text-base font-medium"
                                >
                                    {notificationsForm.processing ? 'Saving...' : 'Save Preferences'}
                                </button>
                            </form>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}