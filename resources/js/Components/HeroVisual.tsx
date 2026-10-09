import { useEffect, useState } from 'react';
import { Sparkles, Check, Circle } from 'lucide-react';

export default function HeroVisual() {
    const [typedText, setTypedText] = useState('');
    const [dots, setDots] = useState('');
    const [progress, setProgress] = useState(0);
    const fullText = 'How AI is reshaping content marketing in 2026';

    useEffect(() => {
        let i = 0;
        const interval = setInterval(() => {
            if (i <= fullText.length) {
                setTypedText(fullText.substring(0, i));
                i++;
            } else {
                clearInterval(interval);
            }
        }, 60);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const interval = setInterval(() => {
            setDots((d) => (d.length >= 3 ? '' : d + '.'));
        }, 500);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const timer = setInterval(() => {
            setProgress((p) => {
                if (p >= 78) return 78;
                return p + 1;
            });
        }, 40);
        return () => clearInterval(timer);
    }, []);

    return (
        <div className="relative w-full max-w-[460px] ml-auto">
            {/* Gold glow */}
            <div className="absolute -inset-4 bg-verbena-gold/[0.07] blur-[60px] rounded-3xl pointer-events-none" />

            {/* Small AI-NATIVE pill — TOP LEFT, above the card */}
            <div className="relative z-20 mb-3 flex items-center justify-between">
                <div className="flex items-center gap-1.5 bg-verbena-gold/10 border border-verbena-gold/30 text-verbena-gold rounded-full px-3 py-1">
                    <Sparkles size={10} strokeWidth={2} />
                    <span className="font-mono text-[9px] uppercase tracking-widest font-semibold">
                        AI-Native
                    </span>
                </div>
                <div className="flex items-center gap-1.5">
                    <div className="w-1 h-1 rounded-full bg-green-500" />
                    <span className="font-mono text-[9px] uppercase tracking-widest text-verbena-cream/50">
                        Real-time
                    </span>
                </div>
            </div>

            {/* Main Card */}
            <div className="relative bg-verbena-surface border border-verbena-border rounded-xl shadow-2xl shadow-black/50 overflow-hidden">
                {/* Window Chrome */}
                <div className="bg-verbena-cream/70 border-b border-verbena-border px-4 py-2.5 flex items-center gap-3">
                    <div className="flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-[#FF5F57]" />
                        <div className="w-2.5 h-2.5 rounded-full bg-[#FEBC2E]" />
                        <div className="w-2.5 h-2.5 rounded-full bg-[#28C840]" />
                    </div>
                    <div className="flex items-center gap-1.5 ml-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                        <span className="font-mono text-[9px] uppercase tracking-widest text-verbena-muted">
                            Generating
                        </span>
                    </div>
                    <div className="ml-auto font-mono text-[9px] text-verbena-gold">
                        gpt-4o{dots}
                    </div>
                </div>

                {/* Content Body */}
                <div className="p-5 space-y-4">
                    {/* Meta row */}
                    <div className="flex items-center justify-between">
                        <div className="font-mono text-[9px] uppercase tracking-widest text-verbena-gold">
                            Blog Post · 1,840 words
                        </div>
                        <div className="flex items-center gap-1">
                            <div className="w-1 h-1 rounded-full bg-green-500" />
                            <span className="font-mono text-[9px] text-green-600 uppercase tracking-wider">
                                Live
                            </span>
                        </div>
                    </div>

                    {/* Title with typing */}
                    <div className="min-h-[48px]">
                        <div className="font-serif text-base md:text-lg text-verbena-text leading-tight">
                            {typedText}
                            <span className="inline-block w-0.5 h-4 bg-verbena-gold ml-0.5 animate-pulse align-middle" />
                        </div>
                    </div>

                    {/* Skeleton lines */}
                    <div className="space-y-2">
                        <div className="h-1.5 bg-verbena-border rounded-full w-full" />
                        <div className="h-1.5 bg-verbena-border rounded-full w-[92%]" />
                        <div className="h-1.5 bg-verbena-border rounded-full w-[85%]" />
                        <div className="h-1.5 bg-verbena-border rounded-full w-[88%]" />
                    </div>

                    {/* Progress bar */}
                    <div className="pt-1">
                        <div className="flex justify-between text-[10px] font-mono mb-2">
                            <span className="text-verbena-muted">Writing content</span>
                            <span className="text-verbena-gold font-semibold">{progress}%</span>
                        </div>
                        <div className="h-1.5 bg-verbena-border rounded-full overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-verbena-gold to-verbena-gold-light rounded-full transition-all duration-300"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                    </div>

                    {/* Status tags */}
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-3 border-t border-verbena-border">
                        {[
                            { label: 'SEO', done: true },
                            { label: 'Keywords', done: true },
                            { label: 'Tone', done: progress > 50 },
                            { label: 'Factual', done: progress > 60 },
                        ].map((tag, i) => (
                            <div
                                key={i}
                                className={`flex items-center gap-1 text-[10px] font-mono transition-colors duration-300 ${
                                    tag.done ? 'text-green-600' : 'text-verbena-muted'
                                }`}
                            >
                                {tag.done ? (
                                    <Check size={10} strokeWidth={3} />
                                ) : (
                                    <Circle size={8} strokeWidth={2} />
                                )}
                                <span>{tag.label}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Bottom Footer Bar */}
                <div className="bg-verbena-cream/50 border-t border-verbena-border px-4 py-2.5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded-full bg-verbena-gold/20 flex items-center justify-center">
                            <Check size={10} strokeWidth={3} className="text-verbena-gold" />
                        </div>
                        <span className="font-mono text-[9px] text-verbena-muted uppercase tracking-wider">
                            Draft ready
                        </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="h-5 px-2 bg-verbena-gold text-verbena-dark rounded text-[8px] font-medium flex items-center">
                            Review
                        </div>
                        <div className="h-5 px-2 border border-verbena-border text-verbena-muted rounded text-[8px] font-medium flex items-center">
                            Skip
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}