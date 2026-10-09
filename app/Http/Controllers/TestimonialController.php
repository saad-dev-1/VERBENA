<?php

namespace App\Http\Controllers;

use App\Models\Testimonial;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class TestimonialController extends Controller
{
    /**
     * Client submits a testimonial.
     */
    public function store(Request $request)
    {
        /** @var \App\Models\User $user */
        $user = Auth::user();
        $client = $user->client();

        if (!$client) {
            return back()->withErrors(['error' => 'Client profile not found.']);
        }

        // Only owner / admin can submit
        if (!$user->canApproveContent($client)) {
            abort(403, 'Only account owners can submit testimonials.');
        }

        // Only after at least 1 published content
        $publishedCount = $client->contentPieces()->where('status', 'published')->count();
        if ($publishedCount < 1) {
            return back()->withErrors(['error' => 'Submit a testimonial after your first content is published.']);
        }

        // Block multiple pending
        $hasPending = Testimonial::where('client_id', $client->id)->where('status', 'pending')->exists();
        if ($hasPending) {
            return back()->withErrors(['error' => 'You already have a testimonial pending review.']);
        }

        $validated = $request->validate([
            'content' => 'required|string|min:20|max:1000',
            'rating' => 'nullable|integer|between:1,5',
            'author_name' => 'required|string|max:255',
            'author_role' => 'nullable|string|max:255',
            'company_name' => 'nullable|string|max:255',
        ]);

        Testimonial::create([
            'client_id' => $client->id,
            'user_id' => $user->id,
            'content' => $validated['content'],
            'rating' => $validated['rating'] ?? null,
            'author_name' => $validated['author_name'],
            'author_role' => $validated['author_role'] ?? null,
            'company_name' => $validated['company_name'] ?? $client->company_name,
            'status' => 'pending',
        ]);

        return back()->with('success', 'Thank you! Your testimonial is under review.');
    }
}