/**
 * Photos for the sample blog posts and case studies, keyed by slug.
 * Files live in public/images (WebP with a JPG fallback, 1600px wide).
 * Posts without an entry fall back to generated cover art.
 * All photos are from Pexels (free licence); credit is shown anyway.
 */

export interface Photo {
    src: string; // path without extension
    alt: string;
    position?: string; // CSS object-position
    credit: { name: string; profile: string; photo: string };
}

const blog: Record<string, Photo> = {
    'why-most-saas-blogs-fail-and-how-to-fix-yours-in-2026': {
        src: '/images/blog/blog-saas-blogs-fail',
        alt: 'Blank spiral notebook, pen, laptop and a latte on a warm wooden desk',
        credit: {
            name: 'dlxmedia.hu',
            profile: 'https://www.pexels.com/@dlxmedia-hu-215591835/',
            photo: 'https://www.pexels.com/photo/a-cup-of-coffee-and-a-notebook-11911067/',
        },
    },
    'ai-human-the-content-workflow-of-2026': {
        src: '/images/blog/blog-ai-human-workflow',
        alt: 'Hands editing a printed draft with a wooden pen',
        credit: {
            name: 'Ron Lach',
            profile: 'https://www.pexels.com/@ron-lach/',
            photo: 'https://www.pexels.com/photo/a-woman-proof-reading-a-script-7967586/',
        },
    },
    'seo-is-not-dead-it-just-got-smarter': {
        src: '/images/blog/blog-seo-smarter',
        alt: 'Magnifying glass resting on kraft paper envelopes on a wooden table',
        credit: {
            name: 'Towfiqu barbhuiya',
            profile: 'https://www.pexels.com/@towfiqu-barbhuiya-3440682/',
            photo: 'https://www.pexels.com/photo/black-magnifying-glass-on-brown-envelope-13072970/',
        },
    },
    'how-we-cut-content-costs-by-85-without-losing-quality': {
        src: '/images/blog/blog-cut-content-costs',
        alt: 'Minimal beige desk with a laptop corner, phone and glasses',
        credit: {
            name: 'kaboompics',
            profile: 'https://www.pexels.com/@karola-g/',
            photo: 'https://www.pexels.com/photo/smartphone-and-a-laptop-keyboard-on-a-flat-surface-5208871/',
        },
    },
    'the-5-content-types-that-actually-convert-for-b2b-saas': {
        src: '/images/blog/blog-content-types-convert',
        alt: 'Neat flat lay of a notepad, pen, smartwatch and phone on kraft paper',
        credit: {
            name: 'KATRIN BOLOVTSOVA',
            profile: 'https://www.pexels.com/@ekaterina-bolovtsova/',
            photo: 'https://www.pexels.com/photo/a-smartwatch-beside-a-smartphone-with-blank-screen-and-writing-materials-6373212/',
        },
    },
    'content-distribution-the-90-of-work-youre-probably-ignoring': {
        src: '/images/blog/blog-content-distribution',
        alt: 'Kraft envelopes beside a notebook with dried bunny-tail grass',
        credit: {
            name: 'Arina Krasnikova',
            profile: 'https://www.pexels.com/@arina-krasnikova/',
            photo: 'https://www.pexels.com/photo/bunny-tail-grass-on-a-page-of-notebook-5712445/',
        },
    },
};

const caseStudies: Record<string, Photo> = {
    'lumen-coffee-roasters': {
        src: '/images/case-studies/case-lumen-coffee',
        alt: 'Gooseneck kettle pouring water over a pour-over coffee dripper in warm light',
        credit: {
            name: 'Gu Ko',
            profile: 'https://www.pexels.com/@gu-ko-2150570603/',
            photo: 'https://www.pexels.com/photo/perfect-coffee-pour-over-in-tokyo-cafe-31986827/',
        },
    },
    'northfield-fitness': {
        src: '/images/case-studies/case-northfield-fitness',
        alt: 'Quiet, empty fitness studio with wooden machines, brick and tall windows',
        position: '35% 60%',
        credit: {
            name: 'Karl Solano',
            profile: 'https://www.pexels.com/@karlsolano/',
            photo: 'https://www.pexels.com/photo/an-empty-gym-equipments-11036670/',
        },
    },
    'harbor-legal': {
        src: '/images/blog/blog-seo-smarter',
        alt: 'Magnifying glass resting on kraft paper envelopes on a wooden table',
        position: '50% 40%',
        credit: {
            name: 'Towfiqu barbhuiya',
            profile: 'https://www.pexels.com/@towfiqu-barbhuiya-3440682/',
            photo: 'https://www.pexels.com/photo/black-magnifying-glass-on-brown-envelope-13072970/',
        },
    },
};

export type PhotoKind = 'blog' | 'case-study';

export function photoFor(kind: PhotoKind, slug: string): Photo | undefined {
    return (kind === 'blog' ? blog : caseStudies)[slug];
}

/** Every photo with what it illustrates, for the credits list. */
export function allPhotos(): Photo[] {
    // One credit per photo, even where a photo is used twice.
    const all = [...Object.values(blog), ...Object.values(caseStudies)];
    return all.filter((p, i) => all.findIndex((q) => q.src === p.src) === i);
}
