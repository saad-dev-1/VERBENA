import { Head } from '@inertiajs/react';

interface SEOProps {
    title: string;
    description?: string;
    image?: string;
    url?: string;
    type?: 'website' | 'article';
    keywords?: string;
}

export default function SEO({
    title,
    description = 'Verbena — AI-native content studio. We write blogs, social media, and emails for businesses that want measurable growth.',
    image = '/images/product/dashboard.jpg',
    url,
    type = 'website',
    keywords,
}: SEOProps) {
    const siteName = 'Verbena';
    const fullTitle = title.includes(siteName) ? title : `${title} — ${siteName}`;
    const currentUrl = url || (typeof window !== 'undefined' ? window.location.href : '');
    const currentImage = image.startsWith('http') ? image : (typeof window !== 'undefined' ? window.location.origin + image : image);

    return (
        <Head>
            {/* Basic */}
            <title>{fullTitle}</title>
            <meta name="description" content={description} />
            {keywords && <meta name="keywords" content={keywords} />}

            {/* Open Graph (Facebook, LinkedIn, WhatsApp) */}
            <meta property="og:title" content={fullTitle} />
            <meta property="og:description" content={description} />
            <meta property="og:image" content={currentImage} />
            <meta property="og:url" content={currentUrl} />
            <meta property="og:type" content={type} />
            <meta property="og:site_name" content={siteName} />

            {/* Twitter / X */}
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:title" content={fullTitle} />
            <meta name="twitter:description" content={description} />
            <meta name="twitter:image" content={currentImage} />

            {/* Additional */}
            <meta name="robots" content="index, follow" />
            <link rel="canonical" href={currentUrl} />
        </Head>
    );
}