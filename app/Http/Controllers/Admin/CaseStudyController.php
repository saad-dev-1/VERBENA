<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\CaseStudy;
use App\Models\Client;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Inertia\Inertia;

class CaseStudyController extends Controller
{
    public function caseStudies()
    {
        $caseStudies = CaseStudy::with('client')->latest()->get()->map(function ($cs) {
            return [
                'id' => $cs->id,
                'title' => $cs->title,
                'slug' => $cs->slug,
                'industry' => $cs->industry,
                'status' => $cs->status,
                'is_featured' => $cs->is_featured,
                'client_name' => $cs->client?->company_name,
                'published_at' => $cs->published_at,
                'created_at' => $cs->created_at,
            ];
        });

        return Inertia::render('Admin/CaseStudies', [
            'caseStudies' => $caseStudies,
        ]);
    }

    public function createCaseStudy()
    {
        $clients = Client::select('id', 'company_name')->orderBy('company_name')->get();

        return Inertia::render('Admin/CaseStudyEdit', [
            'caseStudy' => null,
            'clients' => $clients,
        ]);
    }

    public function editCaseStudy($id)
    {
        $caseStudy = CaseStudy::findOrFail($id);
        $clients = Client::select('id', 'company_name')->orderBy('company_name')->get();

        return Inertia::render('Admin/CaseStudyEdit', [
            'caseStudy' => $caseStudy,
            'clients' => $clients,
        ]);
    }

    public function storeCaseStudy(Request $request)
    {
        $validated = $this->validateCaseStudy($request);

        $validated['slug'] = CaseStudy::generateSlug($validated['title']);
        $validated['published_at'] = $validated['status'] === 'published' ? now() : null;

        CaseStudy::create($validated);

        Cache::forget('home.case_studies');
        Cache::forget('case_studies.list');

        return redirect('/admin/case-studies')->with('success', 'Case study created.');
    }

    public function updateCaseStudy(Request $request, $id)
    {
        $cs = CaseStudy::findOrFail($id);
        $validated = $this->validateCaseStudy($request, $id);

        if ($cs->status !== 'published' && $validated['status'] === 'published') {
            $validated['published_at'] = $cs->published_at ?? now();
        }

        $slugBefore = $cs->slug;
        $cs->update($validated);

        Cache::forget('home.case_studies');
        Cache::forget('case_studies.list');
        Cache::forget("case_study.{$slugBefore}");
        Cache::forget("case_study.{$cs->slug}");

        return redirect('/admin/case-studies')->with('success', 'Case study updated.');
    }

    public function deleteCaseStudy($id)
    {
        $cs = CaseStudy::findOrFail($id);
        $slug = $cs->slug;

        $cs->delete();

        Cache::forget('home.case_studies');
        Cache::forget('case_studies.list');
        Cache::forget("case_study.{$slug}");

        return back()->with('success', 'Case study deleted.');
    }

    public function toggleCaseStudyPublished($id)
    {
        $cs = CaseStudy::findOrFail($id);

        if ($cs->status === 'published') {
            $cs->update(['status' => 'draft']);
            $msg = 'Unpublished.';
        } else {
            $cs->update([
                'status' => 'published',
                'published_at' => $cs->published_at ?? now(),
            ]);
            $msg = 'Published.';
        }

        Cache::forget('home.case_studies');
        Cache::forget('case_studies.list');
        Cache::forget("case_study.{$cs->slug}");

        return back()->with('success', $msg);
    }

    public function toggleCaseStudyFeatured($id)
    {
        $cs = CaseStudy::findOrFail($id);
        $cs->update(['is_featured' => ! $cs->is_featured]);

        Cache::forget('home.case_studies');
        Cache::forget('case_studies.list');

        return back()->with('success', 'Featured status updated.');
    }

    protected function validateCaseStudy(Request $request, ?int $ignoreId = null): array
    {
        return $request->validate([
            'title' => 'required|string|max:255',
            'client_id' => 'nullable|exists:clients,id',
            'industry' => 'nullable|string|max:100',
            'excerpt' => 'nullable|string|max:500',
            'body' => 'nullable|string',
            'results' => 'nullable|array',
            'results.*.label' => 'required_with:results|string|max:50',
            'results.*.value' => 'required_with:results|string|max:50',
            'status' => 'required|in:draft,published',
            'is_featured' => 'boolean',
        ]);
    }
}
