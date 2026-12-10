import { ReactNode } from 'react';

interface Props {
    eyebrow: string;
    title: ReactNode;
    subtitle?: ReactNode;
    aside?: ReactNode;
    centered?: boolean;
    children?: ReactNode;
}

/**
 * The dark header used by every inner public page: shorter than the home
 * hero, with an optional visual on the right so the space is not empty.
 */
export default function PageHero({ eyebrow, title, subtitle, aside, centered = false, children }: Props) {
    return (
        <section className="bg-dark-premium grain-overlay text-verbena-cream relative overflow-hidden">
            <div
                className="absolute -right-32 -top-32 w-[420px] h-[420px] rounded-full border border-verbena-gold/10 pointer-events-none"
                aria-hidden
            />
            <div
                className="absolute -right-10 top-24 w-[260px] h-[260px] rounded-full border border-verbena-gold/10 pointer-events-none"
                aria-hidden
            />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 md:py-20 lg:py-24 relative z-10">
                <div
                    className={
                        aside
                            ? 'grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center'
                            : centered
                              ? 'max-w-3xl mx-auto text-center'
                              : 'max-w-4xl'
                    }
                >
                    <div className={aside ? 'lg:col-span-7' : ''}>
                        <div
                            className={`flex items-center gap-3 mb-5 md:mb-6 ${centered && !aside ? 'justify-center' : ''}`}
                        >
                            <span className="w-8 h-px bg-verbena-gold shrink-0" />
                            <span className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.25em] text-verbena-gold">
                                {eyebrow}
                            </span>
                        </div>
                        <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl lg:text-7xl leading-[1.02] tracking-[-0.025em] mb-5 md:mb-6">
                            {title}
                        </h1>
                        {subtitle && (
                            <p
                                className={`text-base sm:text-lg md:text-xl text-verbena-cream/70 leading-[1.6] max-w-2xl ${centered && !aside ? 'mx-auto' : ''}`}
                            >
                                {subtitle}
                            </p>
                        )}
                        {children}
                    </div>
                    {aside && <div className="hidden lg:block lg:col-span-5">{aside}</div>}
                </div>
            </div>
        </section>
    );
}

/** A gold italic word for hero titles, e.g. <>Three services. <Accent>One studio.</Accent></> */
export function Accent({ children }: { children: ReactNode }) {
    return <em className="text-verbena-gold italic">{children}</em>;
}

/**
 * A small stack of "draft" cards: the default visual for inner page heroes.
 */
export function DraftStack({ items }: { items: { label: string; title: string; status: string }[] }) {
    return (
        <div className="relative h-[300px] max-w-[420px] ml-auto" aria-hidden>
            {items.slice(0, 3).map((item, i) => {
                const offsets = [
                    'top-0 left-16 rotate-[4deg]',
                    'top-14 left-0 -rotate-[3deg]',
                    'top-28 left-10 rotate-[1deg]',
                ];
                const front = i === Math.min(items.length, 3) - 1;
                return (
                    <div
                        key={i}
                        className={`absolute ${offsets[i]} w-[320px] rounded-lg p-5 shadow-2xl shadow-black/40 ${
                            front
                                ? 'bg-verbena-cream text-verbena-text'
                                : 'bg-[#232323] border border-verbena-cream/10 text-verbena-cream'
                        }`}
                    >
                        <div className="flex items-center justify-between mb-3">
                            <span
                                className={`font-mono text-[10px] uppercase tracking-[0.2em] ${front ? 'text-verbena-gold-dark' : 'text-verbena-gold'}`}
                            >
                                {item.label}
                            </span>
                            <span
                                className={`font-mono text-[9px] uppercase tracking-widest px-2 py-0.5 rounded ${
                                    front ? 'bg-verbena-dark text-verbena-cream' : 'bg-verbena-cream/10 text-verbena-cream/60'
                                }`}
                            >
                                {item.status}
                            </span>
                        </div>
                        {front ? (
                            <div className="font-serif text-xl leading-tight mb-3">{item.title}</div>
                        ) : (
                            <div className="h-3 w-3/4 rounded-full bg-verbena-cream/20 mb-3" />
                        )}
                        <div className="space-y-1.5">
                            <div className={`h-1.5 rounded-full w-full ${front ? 'bg-verbena-border' : 'bg-verbena-cream/10'}`} />
                            <div className={`h-1.5 rounded-full w-11/12 ${front ? 'bg-verbena-border' : 'bg-verbena-cream/10'}`} />
                            <div className={`h-1.5 rounded-full w-2/3 ${front ? 'bg-verbena-border' : 'bg-verbena-cream/10'}`} />
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
