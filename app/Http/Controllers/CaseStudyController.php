<?php

namespace App\Http\Controllers;

use App\Models\CaseStudy;
use Illuminate\Support\Facades\Cache;
use Inertia\Inertia;

class CaseStudyController extends Controller
{
    /**
     * Public listing — cached for 10 minutes.
     */
    public function index()
    {
        $caseStudies = Cache::remember('case_studies.list', 600, function () {
            return CaseStudy::published()
                ->with('client:id,company_name')
                ->latest('published_at')
                ->get()
                // Plain arrays: the cache refuses to rebuild objects (serializable_classes).
                ->toArray();
        });

        return Inertia::render('CaseStudies', [
            'caseStudies' => $caseStudies,
        ]);
    }

    /**
     * Public detail — cached per slug for 10 minutes.
     */
    public function show($slug)
    {
        $caseStudy = Cache::remember("case_study.{$slug}", 600, function () use ($slug) {
            return CaseStudy::where('slug', $slug)
                ->published()
                ->with('client:id,company_name')
                ->firstOrFail()
                ->toArray();
        });

        return Inertia::render('CaseStudyShow', [
            'caseStudy' => $caseStudy,
        ])->withViewData(['meta' => \App\Support\PageMeta::for($caseStudy['title'], $caseStudy['excerpt'] ?? null, $caseStudy['slug'])]);
    }
}
