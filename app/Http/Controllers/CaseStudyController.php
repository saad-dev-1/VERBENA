<?php

namespace App\Http\Controllers;

use App\Models\CaseStudy;
use Inertia\Inertia;

class CaseStudyController extends Controller
{
    public function index()
    {
        $caseStudies = CaseStudy::published()
            ->with('client')
            ->latest('published_at')
            ->get();

        return Inertia::render('CaseStudies', [
            'caseStudies' => $caseStudies,
        ]);
    }

    public function show($slug)
    {
        $caseStudy = CaseStudy::where('slug', $slug)
            ->published()
            ->with('client')
            ->firstOrFail();

        return Inertia::render('CaseStudyShow', [
            'caseStudy' => $caseStudy,
        ]);
    }
}