<?php

namespace App\Support;

use Illuminate\Support\Str;

/**
 * Title, description and share image that crawlers read from the first HTML
 * response. Link previews (WhatsApp, LinkedIn, X) do not run JavaScript, so
 * the React <Head> tags alone never reach them.
 */
class PageMeta
{
    public const DEFAULT_IMAGE = '/images/product/dashboard.jpg';

    /** Share images for the sample posts; resources/js/lib/photos.ts has the same photos. */
    private const IMAGES = [
        'why-most-saas-blogs-fail-and-how-to-fix-yours-in-2026' => '/images/blog/blog-saas-blogs-fail.jpg',
        'ai-human-the-content-workflow-of-2026' => '/images/blog/blog-ai-human-workflow.jpg',
        'seo-is-not-dead-it-just-got-smarter' => '/images/blog/blog-seo-smarter.jpg',
        'how-we-cut-content-costs-by-85-without-losing-quality' => '/images/blog/blog-cut-content-costs.jpg',
        'the-5-content-types-that-actually-convert-for-b2b-saas' => '/images/blog/blog-content-types-convert.jpg',
        'content-distribution-the-90-of-work-youre-probably-ignoring' => '/images/blog/blog-content-distribution.jpg',
        'lumen-coffee-roasters' => '/images/case-studies/case-lumen-coffee.jpg',
        'northfield-fitness' => '/images/case-studies/case-northfield-fitness.jpg',
        'harbor-legal' => '/images/blog/blog-seo-smarter.jpg',
    ];

    public static function for(string $title, ?string $description, ?string $slug = null, string $type = 'article'): array
    {
        return [
            'title' => $title.' — Verbena',
            'description' => Str::limit(strip_tags((string) $description), 180),
            'image' => url(self::IMAGES[$slug] ?? self::DEFAULT_IMAGE),
            'type' => $type,
        ];
    }

    public static function defaults(): array
    {
        return [
            'title' => 'Verbena — AI-native content studio',
            'description' => 'Blogs, social posts and emails for growing businesses, written in your brand voice, edited by people, ready for your approval every month.',
            'image' => url(self::DEFAULT_IMAGE),
            'type' => 'website',
        ];
    }
}
