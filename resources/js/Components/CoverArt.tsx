/**
 * A generated cover image for blog posts and case studies. The same seed
 * (usually the slug) always gives the same picture, so no image files are
 * needed and every card still looks different.
 */

interface Props {
    seed: string;
    label?: string | null;
    className?: string;
}

const palettes = [
    { bg: '#1A1A1A', ink: '#B8925A', soft: '#3A3328', text: '#F5F1EA' },
    { bg: '#F5F1EA', ink: '#B8925A', soft: '#E5DCCB', text: '#1A1A1A' },
    { bg: '#2A2520', ink: '#D4B584', soft: '#3D352C', text: '#F5F1EA' },
    { bg: '#EDE7DB', ink: '#1A1A1A', soft: '#DCD2BF', text: '#1A1A1A' },
    { bg: '#B8925A', ink: '#1A1A1A', soft: '#C9A876', text: '#1A1A1A' },
];

function hash(input: string): number {
    let h = 2166136261;
    for (let i = 0; i < input.length; i++) {
        h ^= input.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    // Final mix so similar slugs still spread across every layout.
    h ^= h >>> 16;
    h = Math.imul(h, 0x85ebca6b);
    h ^= h >>> 13;
    h = Math.imul(h, 0xc2b2ae35);
    h ^= h >>> 16;
    return h >>> 0;
}

export default function CoverArt({ seed, label, className = '' }: Props) {
    const h = hash(seed);
    const p = palettes[h % palettes.length];
    const layout = Math.floor(h / palettes.length) % 4;
    const shift = (Math.floor(h / 97) % 60) - 30;

    return (
        <div className={`relative overflow-hidden ${className}`} style={{ backgroundColor: p.bg }}>
            <svg viewBox="0 0 400 225" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full" aria-hidden>
                {layout === 0 && (
                    <>
                        <circle cx={280 + shift} cy="112" r="120" fill={p.soft} />
                        <circle cx={280 + shift} cy="112" r="70" fill="none" stroke={p.ink} strokeWidth="2" />
                        <line x1="0" y1="190" x2="400" y2="190" stroke={p.ink} strokeWidth="1" opacity="0.5" />
                    </>
                )}
                {layout === 1 && (
                    <>
                        <rect x={210 + shift} y="-20" width="160" height="270" fill={p.soft} transform="rotate(12 290 112)" />
                        {[0, 1, 2, 3, 4].map((i) => (
                            <line key={i} x1="40" y1={60 + i * 26} x2={180 + (i % 2) * 40} y2={60 + i * 26} stroke={p.ink} strokeWidth="2" opacity={1 - i * 0.15} />
                        ))}
                    </>
                )}
                {layout === 2 && (
                    <>
                        <path d={`M0 225 Q ${200 + shift} ${40 + shift} 400 160 L400 225 Z`} fill={p.soft} />
                        <circle cx={300 - shift} cy="70" r="28" fill={p.ink} />
                        <path d={`M0 200 Q ${200 + shift} ${70 + shift} 400 185`} fill="none" stroke={p.ink} strokeWidth="1.5" />
                    </>
                )}
                {layout === 3 && (
                    <>
                        {[0, 1, 2, 3].map((i) => (
                            <circle key={i} cx={320 + shift / 2} cy="225" r={60 + i * 45} fill="none" stroke={p.ink} strokeWidth="1.5" opacity={0.9 - i * 0.2} />
                        ))}
                        <rect x="40" y="40" width="64" height="64" fill={p.soft} />
                    </>
                )}
            </svg>
            {label && (
                <span
                    className="absolute left-4 bottom-3 font-mono text-[10px] uppercase tracking-[0.2em]"
                    style={{ color: p.text, opacity: 0.75 }}
                >
                    {label}
                </span>
            )}
        </div>
    );
}
