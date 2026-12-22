<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Testimonial;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Inertia\Inertia;

class TestimonialController extends Controller
{
    public function testimonials(Request $request)
    {
        $status = $this->textInput($request, 'status', 'pending');

        $query = Testimonial::with(['client', 'user', 'reviewer']);

        if ($status !== 'all') {
            $query->where('status', $status);
        }

        $testimonials = $query->latest()->paginate(20)->withQueryString();

        $stats = [
            'pending' => Testimonial::where('status', 'pending')->count(),
            'approved' => Testimonial::where('status', 'approved')->count(),
            'rejected' => Testimonial::where('status', 'rejected')->count(),
            'featured' => Testimonial::where('is_featured', true)->count(),
        ];

        return Inertia::render('Admin/Testimonials', [
            'testimonials' => $testimonials,
            'stats' => $stats,
            'filters' => ['status' => $status],
        ]);
    }

    public function approveTestimonial($id)
    {
        $t = Testimonial::findOrFail($id);

        if (! $t->isPending()) {
            return back()->withErrors(['error' => 'Already reviewed.']);
        }

        $t->update([
            'status' => 'approved',
            'reviewed_by' => Auth::id(),
            'reviewed_at' => now(),
        ]);

        Cache::forget('home.testimonials');

        return back()->with('success', 'Testimonial approved.');
    }

    public function rejectTestimonial(Request $request, $id)
    {
        $validated = $request->validate([
            'reason' => 'required|string|max:500',
        ]);

        $t = Testimonial::findOrFail($id);

        if (! $t->isPending()) {
            return back()->withErrors(['error' => 'Already reviewed.']);
        }

        $t->update([
            'status' => 'rejected',
            'reviewed_by' => Auth::id(),
            'reviewed_at' => now(),
            'rejection_reason' => $validated['reason'],
        ]);

        Cache::forget('home.testimonials');

        return back()->with('success', 'Testimonial rejected.');
    }

    public function deleteTestimonial($id)
    {
        Testimonial::findOrFail($id)->delete();

        Cache::forget('home.testimonials');

        return back()->with('success', 'Testimonial deleted.');
    }

    public function toggleTestimonialFeatured($id)
    {
        $t = Testimonial::findOrFail($id);

        if (! $t->isApproved()) {
            return back()->withErrors(['error' => 'Only approved testimonials can be featured.']);
        }

        $t->update(['is_featured' => ! $t->is_featured]);

        Cache::forget('home.testimonials');

        return back()->with('success', $t->is_featured ? 'Featured on homepage.' : 'Removed from homepage.');
    }
}
