import { Link, router } from '@inertiajs/react';
import { Check, ArrowRight, FileText, Palette, Image, BarChart3, X, Sparkles } from 'lucide-react';
import { useState } from 'react';

interface Props {
    steps: {
        has_requested_content: boolean;
        has_brand_voice: boolean;
        has_logo: boolean;
        has_viewed_reports: boolean;
    };
}

export default function OnboardingChecklist({ steps }: Props) {
    const [dismissed, setDismissed] = useState(false);

    const items = [
        {
            key: 'has_requested_content',
            icon: FileText,
            label: 'Request your first content',
            desc: 'AI drafts in 20-60 seconds',
            href: '/content/create',
            completed: steps.has_requested_content,
        },
        {
            key: 'has_brand_voice',
            icon: Palette,
            label: 'Set your brand voice',
            desc: 'Tone, keywords, target audience',
            href: '/settings',
            completed: steps.has_brand_voice,
        },
        {
            key: 'has_logo',
            icon: Image,
            label: 'Upload your logo',
            desc: 'For brand consistency',
            href: '/settings',
            completed: steps.has_logo,
        },
        {
            key: 'has_viewed_reports',
            icon: BarChart3,
            label: 'Check your reports',
            desc: 'Track content performance',
            href: '/reports',
            completed: steps.has_viewed_reports,
        },
    ];

    const completedCount = items.filter((i) => i.completed).length;
    const totalCount = items.length;
    const percent = Math.round((completedCount / totalCount) * 100);
    const allComplete = completedCount === totalCount;

    const handleMarkComplete = () => {
        router.post('/onboarding/complete', {}, { preserveScroll: true });
    };

    if (dismissed) return null;

    return (
        <div className="bg-verbena-surface border border-verbena-border rounded-lg mb-6 md:mb-8 overflow-hidden relative">
            {/* Dismiss button */}
            <button
                onClick={() => setDismissed(true)}
                className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center text-verbena-muted hover:text-verbena-text transition rounded-md hover:bg-verbena-cream z-10"
                aria-label="Dismiss"
            >
                <X size={16} />
            </button>

            {/* Header */}
            <div className="p-5 md:p-6 border-b border-verbena-border">
                <div className="flex items-center gap-2 mb-2">
                    <div className="w-2 h-2 rounded-full bg-verbena-gold animate-pulse" />
                    <span className="font-mono text-xs uppercase tracking-[0.2em] text-verbena-gold">
                        Getting Started
                    </span>
                </div>
                <h3 className="font-serif text-xl md:text-2xl text-verbena-text mb-3">
                    {allComplete ? "You're all set!" : 'Complete your setup'}
                </h3>

                {/* Progress bar */}
                <div className="flex items-center gap-3">
                    <div className="flex-1 h-1.5 bg-verbena-border rounded-full overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-verbena-gold to-verbena-gold-light rounded-full transition-all duration-500"
                            style={{ width: `${percent}%` }}
                        />
                    </div>
                    <div className="font-mono text-xs text-verbena-muted whitespace-nowrap">
                        {completedCount}/{totalCount}
                    </div>
                </div>
            </div>

            {/* Steps */}
            <div className="divide-y divide-verbena-border">
                {items.map((item) => {
                    const Icon = item.icon;
                    return (
                        <Link
                            key={item.key}
                            href={item.href}
                            className={`flex items-center gap-3 md:gap-4 p-4 md:p-5 hover:bg-verbena-cream/50 transition group ${
                                item.completed ? 'opacity-60' : ''
                            }`}
                        >
                            <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${
                                item.completed
                                    ? 'bg-green-100 text-green-600'
                                    : 'bg-verbena-cream text-verbena-gold'
                            }`}>
                                {item.completed ? <Check size={16} strokeWidth={3} /> : <Icon size={16} strokeWidth={1.75} />}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className={`text-sm md:text-base font-medium ${item.completed ? 'line-through text-verbena-muted' : 'text-verbena-text'}`}>
                                    {item.label}
                                </div>
                                <div className="text-xs text-verbena-muted">{item.desc}</div>
                            </div>
                            {!item.completed && (
                                <ArrowRight size={16} className="text-verbena-muted group-hover:text-verbena-gold group-hover:translate-x-1 transition-all flex-shrink-0" />
                            )}
                        </Link>
                    );
                })}
            </div>

            {/* Footer */}
            {allComplete && (
                <div className="p-5 md:p-6 bg-verbena-cream border-t border-verbena-border text-center">
                                        <div className="text-sm text-verbena-text mb-3 flex items-center justify-center gap-2">
                        <Sparkles size={16} className="text-verbena-gold" />
                        Nice work! You're ready to grow with Verbena.
                    </div>
                    <button
                        onClick={handleMarkComplete}
                        className="bg-verbena-gold text-verbena-dark px-6 py-3 rounded-md hover:bg-verbena-gold-dark transition text-sm font-medium"
                    >
                        Complete Onboarding
                    </button>
                </div>
            )}
        </div>
    );
}