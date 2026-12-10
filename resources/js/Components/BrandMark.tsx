import { SVGAttributes } from 'react';

/**
 * The Verbena mark: two leaves forming a V, holding a small cluster of
 * florets, the way a verbena flower head sits on its stem.
 * The same drawing lives in public/favicon.svg and public/images/brand/.
 */
export function BrandMark({
    leaf = 'currentColor',
    floret = '#B8925A',
    ...props
}: SVGAttributes<SVGSVGElement> & { leaf?: string; floret?: string }) {
    return (
        <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false" {...props}>
            <path d="M16 27.5C11 22 7.5 14 6 5.5c5.5 3.5 8.5 10.5 10 22Z" fill={leaf} />
            <path d="M16 27.5c5-5.5 8.5-13.5 10-22-5.5 3.5-8.5 10.5-10 22Z" fill={leaf} />
            <g fill={floret}>
                <circle cx="16" cy="7.2" r="1.8" />
                <circle cx="13.6" cy="10.4" r="1.8" />
                <circle cx="18.4" cy="10.4" r="1.8" />
                <circle cx="16" cy="13.6" r="1.8" />
            </g>
        </svg>
    );
}

type LogoProps = {
    /** "light" sits on cream or white, "dark" on the black sidebars and footer. */
    tone?: 'light' | 'dark';
    size?: 'sm' | 'md' | 'lg';
    className?: string;
};

const sizes = {
    sm: { mark: 'w-6 h-6', word: 'text-xl', gap: 'gap-1.5' },
    md: { mark: 'w-7 h-7 sm:w-8 sm:h-8', word: 'text-xl sm:text-2xl', gap: 'gap-2' },
    lg: { mark: 'w-9 h-9 sm:w-11 sm:h-11', word: 'text-2xl sm:text-3xl md:text-4xl', gap: 'gap-2.5' },
};

/** The mark beside the wordmark. Wrap it in a link where it should lead home. */
export default function Logo({ tone = 'light', size = 'md', className = '' }: LogoProps) {
    const s = sizes[size];
    const leaf = tone === 'dark' ? '#F5F1EA' : '#1A1A1A';

    return (
        <span className={`inline-flex items-center ${s.gap} ${className}`}>
            <BrandMark leaf={leaf} className={`${s.mark} shrink-0 -mt-0.5`} />
            <span className={`font-serif leading-none ${s.word}`}>Verbena</span>
        </span>
    );
}
