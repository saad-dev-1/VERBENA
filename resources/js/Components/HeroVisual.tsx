import { useEffect, useState } from 'react';
import { Check, Sparkles, Clock } from 'lucide-react';

/**
 * The home hero's product story, on a loop: a brief comes in, the AI writes
 * the draft, the client approves it. Visitors who prefer reduced motion see
 * the finished state only.
 */

const BRIEF = 'Social post · Why we roast on Tuesdays';
const DRAFT =
    'Every Tuesday at 6am, our roaster fires up. By Thursday the beans are at your door, at their peak. Fresh is not a slogan here; it is a schedule.';

type Stage = 'brief' | 'writing' | 'ready' | 'approved';

function usePrefersReducedMotion(): boolean {
    const [reduced, setReduced] = useState(false);
    useEffect(() => {
        const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        setReduced(mq.matches);
        const on = () => setReduced(mq.matches);
        mq.addEventListener('change', on);
        return () => mq.removeEventListener('change', on);
    }, []);
    return reduced;
}

export default function HeroVisual() {
    const reduced = usePrefersReducedMotion();
    const [stage, setStage] = useState<Stage>('brief');
    const [chars, setChars] = useState(0);

    useEffect(() => {
        if (reduced) {
            setStage('approved');
            setChars(DRAFT.length);
            return;
        }

        let cancelled = false;
        const timers: number[] = [];
        const wait = (ms: number) => new Promise<void>((r) => timers.push(window.setTimeout(r, ms)));

        (async () => {
            while (!cancelled) {
                setStage('brief');
                setChars(0);
                await wait(1400);
                if (cancelled) return;
                setStage('writing');
                for (let i = 1; i <= DRAFT.length && !cancelled; i += 2) {
                    setChars(i);
                    await wait(28);
                }
                setChars(DRAFT.length);
                setStage('ready');
                await wait(1600);
                if (cancelled) return;
                setStage('approved');
                await wait(3200);
            }
        })();

        return () => {
            cancelled = true;
            timers.forEach(clearTimeout);
        };
    }, [reduced]);

    const progress = Math.round((chars / DRAFT.length) * 100);
    const done = stage === 'ready' || stage === 'approved';

    return (
        <div className="relative w-full max-w-[540px] lg:max-w-[580px] xl:max-w-[600px] mx-auto lg:mx-0 pt-12 pb-10" aria-hidden>
            {/* Glow */}
            <div className="absolute inset-x-6 inset-y-10 bg-verbena-gold/[0.10] blur-[80px] rounded-full pointer-events-none" />

            {/* Floating chip: timing */}
            <div className="hero-float absolute left-2 sm:-left-10 top-0 z-20 hidden sm:flex items-center gap-2 bg-verbena-dark/90 backdrop-blur border border-verbena-cream/10 rounded-full pl-2 pr-3 py-1.5 shadow-xl">
                <span className="w-6 h-6 rounded-full bg-verbena-gold/15 flex items-center justify-center">
                    <Clock size={12} className="text-verbena-gold" />
                </span>
                <span className="font-mono text-[10px] uppercase tracking-widest text-verbena-cream/80">
                    Draft in ~30s
                </span>
            </div>

            {/* Main card */}
            <div className="relative z-10 bg-verbena-surface border border-verbena-border rounded-xl shadow-2xl shadow-black/50 overflow-hidden">
                {/* Brief bar */}
                <div className="bg-verbena-cream border-b border-verbena-border px-4 py-3 flex items-center gap-3">
                    <span className="w-7 h-7 rounded-md bg-verbena-dark flex items-center justify-center shrink-0">
                        <Sparkles size={13} className="text-verbena-gold" />
                    </span>
                    <div className="min-w-0">
                        <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-verbena-muted">Brief</div>
                        <div className="text-xs text-verbena-text truncate">{BRIEF}</div>
                    </div>
                    <span
                        className={`ml-auto shrink-0 font-mono text-[9px] uppercase tracking-widest px-2 py-1 rounded transition-colors duration-500 ${
                            stage === 'approved'
                                ? 'bg-green-50 text-green-700'
                                : done
                                  ? 'bg-amber-50 text-amber-700'
                                  : 'bg-verbena-dark text-verbena-cream'
                        }`}
                    >
                        {stage === 'approved' ? 'Approved' : done ? 'In review' : stage === 'writing' ? 'Writing' : 'Queued'}
                    </span>
                </div>

                {/* Draft */}
                <div className="p-5">
                    <div className="flex items-center justify-between mb-3">
                        <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-verbena-gold-dark">
                            Lumen Coffee Roasters
                        </span>
                        <span className="font-mono text-[9px] text-verbena-muted">gemini</span>
                    </div>
                    <div className="font-serif text-xl lg:text-2xl leading-snug text-verbena-text mb-3">
                        Why we roast on Tuesdays
                    </div>
                    <p className="text-[13px] lg:text-sm leading-relaxed text-verbena-text/80 min-h-[88px]">
                        {DRAFT.slice(0, chars)}
                        {stage === 'writing' && (
                            <span className="inline-block w-0.5 h-3.5 bg-verbena-gold ml-0.5 align-middle animate-pulse" />
                        )}
                        {stage === 'brief' && (
                            <span className="block space-y-2 pt-1">
                                <span className="block h-1.5 rounded-full bg-verbena-border w-full" />
                                <span className="block h-1.5 rounded-full bg-verbena-border w-11/12" />
                                <span className="block h-1.5 rounded-full bg-verbena-border w-2/3" />
                            </span>
                        )}
                    </p>

                    <div className="mt-4 h-1 bg-verbena-border rounded-full overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-verbena-gold-dark to-verbena-gold rounded-full transition-[width] duration-200"
                            style={{ width: `${progress}%` }}
                        />
                    </div>

                    <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5">
                        {['Brand voice', 'Hook', 'Hashtags', 'CTA'].map((label, i) => {
                            const ok = progress > 20 + i * 22;
                            return (
                                <span
                                    key={label}
                                    className={`flex items-center gap-1 text-[10px] font-mono transition-colors duration-300 ${ok ? 'text-green-700' : 'text-verbena-muted/60'}`}
                                >
                                    <Check size={10} strokeWidth={3} className={ok ? '' : 'opacity-30'} />
                                    {label}
                                </span>
                            );
                        })}
                    </div>
                </div>

                {/* Actions */}
                <div className="bg-verbena-cream/60 border-t border-verbena-border px-4 py-3 flex items-center justify-end gap-2">
                    <span className="h-7 px-3 border border-verbena-border rounded text-[11px] text-verbena-muted flex items-center">
                        Request changes
                    </span>
                    <span
                        className={`h-7 px-3 rounded text-[11px] font-medium flex items-center gap-1 transition-all duration-300 ${
                            stage === 'approved'
                                ? 'bg-green-700 text-white'
                                : done
                                  ? 'bg-verbena-dark text-verbena-cream ring-2 ring-verbena-gold/50'
                                  : 'bg-verbena-dark/40 text-verbena-cream/70'
                        }`}
                    >
                        {stage === 'approved' && <Check size={11} strokeWidth={3} />}
                        {stage === 'approved' ? 'Approved' : 'Approve'}
                    </span>
                </div>
            </div>

            {/* Floating chip: approval */}
            <div
                className={`absolute right-2 sm:-right-10 bottom-0 z-20 flex items-center gap-2.5 bg-verbena-surface border border-verbena-border rounded-lg pl-2 pr-4 py-2 shadow-xl transition-all duration-500 ${
                    stage === 'approved' ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
                }`}
            >
                <span className="w-8 h-8 rounded-full bg-verbena-gold text-verbena-dark font-serif flex items-center justify-center">M</span>
                <span className="leading-tight">
                    <span className="block text-xs text-verbena-text font-medium">Maya approved it</span>
                    <span className="block text-[10px] text-verbena-muted">Scheduled for Tuesday</span>
                </span>
            </div>
        </div>
    );
}
