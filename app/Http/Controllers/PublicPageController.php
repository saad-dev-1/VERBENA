<?php

namespace App\Http\Controllers;

use App\Models\CaseStudy;
use App\Models\ContentPiece;
use App\Models\Testimonial;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

class PublicPageController extends Controller
{
    public function home()
    {
        // With the demo on, every client is sample data, so its testimonials stay
        // inside the demo admin and are never shown to visitors as real reviews.
        $testimonials = config('verbena.demo_enabled') ? [] : Cache::remember('home.testimonials', 600, fn () => Testimonial::approved()
            ->orderByDesc('is_featured')
            ->latest()
            ->take(6)
            ->get()
            ->map(fn ($t) => [
                'id' => $t->id,
                'content' => $t->content,
                'rating' => $t->rating,
                'author_name' => $t->author_name,
                'author_role' => $t->author_role,
                'company_name' => $t->company_name,
                'is_featured' => $t->is_featured,
            ])
            // Plain arrays: the cache refuses to rebuild objects (serializable_classes).
            ->all());

        $featuredCaseStudies = Cache::remember('home.case_studies', 600, fn () => CaseStudy::published()
            ->orderByDesc('is_featured')
            ->latest('published_at')
            ->take(3)
            ->get()
            ->map(fn ($cs) => [
                'id' => $cs->id,
                'title' => $cs->title,
                'slug' => $cs->slug,
                'industry' => $cs->industry,
                'excerpt' => $cs->excerpt,
                'results' => $cs->results,
            ])
            ->all());

        return Inertia::render('Home', [
            'canLogin' => Route::has('login'),
            'canRegister' => Route::has('register'),
            'testimonials' => $testimonials,
            'featuredCaseStudies' => $featuredCaseStudies,
        ]);
    }

    /** A published piece, shared by its public link. */
    public function content(string $slug)
    {
        $content = ContentPiece::where('slug', $slug)
            ->where('is_public', true)
            ->where('status', 'published')
            ->with('client:id,company_name')
            ->firstOrFail();

        return Inertia::render('PublicContent', ['content' => $content]);
    }

    public function sitemap()
    {
        $urls = [
            ['loc' => url('/'), 'changefreq' => 'weekly', 'priority' => '1.0'],
            ['loc' => url('/services'), 'changefreq' => 'monthly', 'priority' => '0.9'],
            ['loc' => url('/pricing'), 'changefreq' => 'monthly', 'priority' => '0.9'],
            ['loc' => url('/about'), 'changefreq' => 'monthly', 'priority' => '0.7'],
            ['loc' => url('/contact'), 'changefreq' => 'monthly', 'priority' => '0.7'],
            ['loc' => url('/blog'), 'changefreq' => 'weekly', 'priority' => '0.8'],
            ['loc' => url('/case-studies'), 'changefreq' => 'monthly', 'priority' => '0.8'],
        ];

        ContentPiece::where('is_public', true)
            ->where('status', 'published')
            ->select('slug', 'updated_at')
            ->each(function ($piece) use (&$urls) {
                $urls[] = [
                    'loc' => url('/p/'.$piece->slug),
                    'changefreq' => 'monthly',
                    'priority' => '0.6',
                    'lastmod' => $piece->updated_at->toAtomString(),
                ];
            });

        $xml = '<?xml version="1.0" encoding="UTF-8"?>'."\n";
        $xml .= '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'."\n";

        foreach ($urls as $url) {
            $xml .= "  <url>\n    <loc>".htmlspecialchars($url['loc'])."</loc>\n";
            if (isset($url['lastmod'])) {
                $xml .= "    <lastmod>{$url['lastmod']}</lastmod>\n";
            }
            $xml .= "    <changefreq>{$url['changefreq']}</changefreq>\n    <priority>{$url['priority']}</priority>\n  </url>\n";
        }

        return response($xml.'</urlset>', 200)->header('Content-Type', 'application/xml');
    }
}
