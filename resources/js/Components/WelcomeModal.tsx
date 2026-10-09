import { Link, router } from '@inertiajs/react';
import { X, Sparkles, FileText, Settings, BarChart3, ArrowRight } from 'lucide-react';

interface Props {
    onClose: () => void;
}

export default function WelcomeModal({ onClose }: Props) {
        const handleClose = () => {
        onClose();
        router.post('/onboarding/welcome-seen', {}, {
            preserveScroll: true,
        });
    };

    const steps = [
        {
            icon: Sparkles,
            title: 'Request your first content',
            desc: 'AI drafts in 20-60 seconds. Review, approve, or request changes.',
        },
        {
            icon: Settings,
            title: 'Set your brand voice',
            desc: 'Add tone, keywords, logo, and colors so every piece sounds like you.',
        },
        {
            icon: BarChart3,
            title: 'Track performance',
            desc: 'See content stats, growth, and monthly reports in real time.',
        },
    ];

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-fade-in">
            <div className="bg-verbena-surface rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-scale-in">
                {/* Header */}
                <div className="relative bg-dark-premium grain-overlay text-verbena-cream p-6 md:p-8 rounded-t-lg">
                    <button
                        onClick={handleClose}
                        className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center text-verbena-cream/60 hover:text-verbena-cream transition rounded-md hover:bg-verbena-cream/10"
                        aria-label="Close"
                    >
                        <X size={20} />
                    </button>

                    <div className="flex items-center gap-2 mb-3">
                        <Sparkles size={16} className="text-verbena-gold" />
                        <span className="font-mono text-xs uppercase tracking-[0.25em] text-verbena-gold">
                            Welcome to Verbena
                        </span>
                    </div>

                    <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl leading-tight mb-3">
                        Your content command center is ready.
                    </h2>
                    <p className="text-verbena-cream/70 text-sm md:text-base leading-relaxed max-w-lg">
                        Here's a quick tour of what you can do. It takes 30 seconds.
                    </p>
                </div>

                {/* Steps */}
                <div className="p-6 md:p-8">
                    <div className="space-y-4 mb-6">
                        {steps.map((step, i) => {
                            const Icon = step.icon;
                            return (
                                <div key={i} className="flex items-start gap-4 p-4 border border-verbena-border rounded-lg hover:border-verbena-gold/40 transition">
                                    <div className="w-10 h-10 rounded-full bg-verbena-gold/10 flex items-center justify-center flex-shrink-0">
                                        <Icon size={18} className="text-verbena-gold" strokeWidth={1.75} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="font-mono text-[10px] text-verbena-gold font-semibold">
                                                STEP {i + 1}
                                            </span>
                                        </div>
                                        <h3 className="font-medium text-verbena-text text-sm md:text-base mb-1">
                                            {step.title}
                                        </h3>
                                        <p className="text-xs md:text-sm text-verbena-muted leading-relaxed">
                                            {step.desc}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-verbena-border">
                        <Link
                            href="/content/create"
                            onClick={handleClose}
                            className="flex-1 inline-flex items-center justify-center gap-2 bg-verbena-gold text-verbena-dark px-6 py-3 rounded-md hover:bg-verbena-gold-dark transition font-medium text-sm md:text-base"
                        >
                            Request First Content
                            <ArrowRight size={16} />
                        </Link>
                        <button
                            onClick={handleClose}
                            className="flex-1 sm:flex-initial px-6 py-3 rounded-md border border-verbena-border text-verbena-text hover:border-verbena-text transition text-sm md:text-base"
                        >
                            I'll explore myself
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}