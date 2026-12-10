import CoverArt from '@/Components/CoverArt';
import { photoFor, Photo, PhotoKind } from '@/lib/photos';

interface Props {
    kind: PhotoKind;
    slug: string;
    className?: string;
    /** Label for the generated art fallback. */
    label?: string | null;
    /** Load right away (detail page hero) instead of lazily (cards). */
    eager?: boolean;
}

/**
 * The cover for a blog post or case study: its photo when there is one,
 * generated art otherwise (e.g. a post an admin wrote later).
 */
export default function Cover({ kind, slug, className = '', label, eager = false }: Props) {
    const photo = photoFor(kind, slug);
    if (!photo) {
        return <CoverArt seed={slug} label={label} className={className} />;
    }

    return (
        <div className={`relative overflow-hidden bg-verbena-cream ${className}`}>
            <picture>
                <source srcSet={`${photo.src}.webp`} type="image/webp" />
                <img
                    src={`${photo.src}.jpg`}
                    alt={photo.alt}
                    width={1600}
                    height={1067}
                    loading={eager ? 'eager' : 'lazy'}
                    decoding="async"
                    className="absolute inset-0 w-full h-full object-cover"
                    style={{ objectPosition: photo.position ?? 'center' }}
                />
            </picture>
            {/* A very light cream wash so the set reads as one. */}
            <div className="absolute inset-0 bg-verbena-cream/[0.07] pointer-events-none" aria-hidden />
        </div>
    );
}

export function PhotoCredit({ kind, slug, className = '' }: { kind: PhotoKind; slug: string; className?: string }) {
    const photo = photoFor(kind, slug);
    if (!photo) return null;
    return <CreditLine photo={photo} className={className} />;
}

export function CreditLine({ photo, className = '' }: { photo: Photo; className?: string }) {
    const link = 'underline decoration-verbena-border underline-offset-2 hover:text-verbena-gold-dark transition';
    return (
        <p className={`text-xs text-verbena-muted ${className}`}>
            Photo by{' '}
            <a href={photo.credit.profile} target="_blank" rel="noopener noreferrer" className={link}>
                {photo.credit.name}
            </a>{' '}
            on{' '}
            <a href={photo.credit.photo} target="_blank" rel="noopener noreferrer" className={link}>
                Pexels
            </a>
        </p>
    );
}

/** Absolute-path image for social cards, or undefined to keep the default. */
export function ogImage(kind: PhotoKind, slug: string): string | undefined {
    const photo = photoFor(kind, slug);
    return photo ? `${photo.src}.jpg` : undefined;
}
