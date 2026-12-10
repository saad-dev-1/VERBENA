<?php

namespace App\Http\Controllers;

use App\Jobs\GenerateContentJob;
use App\Models\Client;
use App\Models\ContentPiece;
use App\Models\ContentRequest;
use App\Services\PlanUsage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class ContentGenerationController extends Controller
{
    public function create(PlanUsage $usage)
    {
        /** @var \App\Models\User $user */
        $user = Auth::user();
        $client = $user->client();

        if (!$client || !$user->canCreateContent($client)) {
            abort(403, 'You do not have permission to create content.');
        }

        return Inertia::render('ContentCreate', ['usage' => $usage->summary($client)]);
    }

    public function store(Request $request, PlanUsage $usage)
    {
        $validated = $request->validate([
            'type' => 'required|in:blog,social,email',
            'title' => 'required|string|max:255',
            'topic' => 'required|string|max:2000',
            'keywords' => 'nullable|string|max:500',
            'notes' => 'nullable|string|max:2000',
            'priority' => 'nullable|in:low,normal,high',
        ]);

        /** @var \App\Models\User $user */
        $user = Auth::user();
        /** @var Client|null $client */
        $client = $user->client();

        if (!$client) {
            return back()->withErrors(['error' => 'Client profile not found.']);
        }

        // Permission check — viewer cannot create content
        if (!$user->canCreateContent($client)) {
            abort(403, 'You do not have permission to create content.');
        }

        // Check the plan limit and record the request under one lock, so two
        // quick submissions cannot both take the last slot.
        $contentRequest = Cache::lock("content-quota:{$client->id}", 10)->block(5, function () use ($client, $usage, $validated) {
            if ($usage->remaining($client, $validated['type']) < 1) {
                $limit = $usage->limit($client, $validated['type']);

                throw ValidationException::withMessages([
                    'type' => $limit === 0
                        ? "Your plan does not include {$validated['type']} content. Upgrade on the Billing page to unlock it."
                        : "You have used all {$limit} {$validated['type']} pieces in your plan this month. They reset on the 1st, or you can upgrade on the Billing page.",
                ]);
            }

            return ContentRequest::create([
                'client_id' => $client->id,
                'type' => $validated['type'],
                'title' => $validated['title'],
                'topic' => $validated['topic'],
                'keywords' => $validated['keywords'] ?? null,
                'notes' => $validated['notes'] ?? null,
                'priority' => $validated['priority'] ?? 'normal',
                'status' => 'in_progress',
                'is_ai_generated' => true,
            ]);
        });

        // Runs in the background on a queue worker. With the "sync" queue (the
        // serverless demo) it runs right here; a failure has already been
        // recorded on the request by the job, so just show that page.
        try {
            GenerateContentJob::dispatch($contentRequest, $validated);
        } catch (\Throwable $e) {
            Log::warning('Content generation failed during the request', ['request_id' => $contentRequest->id]);
        }

        return redirect()
            ->route('requests.show', $contentRequest->id)
            ->with('success', 'AI is writing your content...');
    }

    public function approve(ContentPiece $content)
    {
        /** @var \App\Models\User $user */
        $user = Auth::user();
        /** @var Client|null $client */
        $client = $user->client();

        if (!$client || $content->client_id !== $client->id) {
            abort(403);
        }

        // Permission check — only admin/owner can approve
        if (!$user->canApproveContent($client)) {
            abort(403, 'You do not have permission to approve content.');
        }

        $content->update(['status' => 'approved']);

        return back()->with('success', 'Content approved.');
    }

    public function publish(ContentPiece $content)
    {
        /** @var \App\Models\User $user */
        $user = Auth::user();
        /** @var Client|null $client */
        $client = $user->client();

        if (!$client || $content->client_id !== $client->id) {
            abort(403);
        }

        // Permission check — only admin/owner can publish
        if (!$user->canApproveContent($client)) {
            abort(403, 'You do not have permission to publish content.');
        }

        // Generate slug if not exists
        $slug = $content->slug ?: ContentPiece::generateSlug($content->title, $content->id);

        $content->update([
            'status' => 'published',
            'is_public' => true,
            'slug' => $slug,
            'published_at' => now(),
        ]);

        return back()->with('success', 'Content published! Share link is ready.');
    }

    public function unpublish(ContentPiece $content)
    {
        /** @var \App\Models\User $user */
        $user = Auth::user();
        /** @var Client|null $client */
        $client = $user->client();

        if (!$client || $content->client_id !== $client->id) {
            abort(403);
        }

        // Permission check — only admin/owner can unpublish
        if (!$user->canApproveContent($client)) {
            abort(403, 'You do not have permission to unpublish content.');
        }

        $content->update([
            'status' => 'approved',
            'is_public' => false,
        ]);

        return back()->with('success', 'Content unpublished.');
    }

    public function requestChanges(Request $request, ContentPiece $content)
    {
        /** @var \App\Models\User $user */
        $user = Auth::user();
        /** @var Client|null $client */
        $client = $user->client();

        if (!$client || $content->client_id !== $client->id) {
            abort(403);
        }

        // Permission check — viewer cannot request changes
        if (!$user->canCreateContent($client)) {
            abort(403, 'You do not have permission to request changes.');
        }

        $validated = $request->validate([
            'feedback' => 'required|string|max:2000',
        ]);

        $content->update(['status' => 'draft']);

        ContentRequest::create([
            'client_id' => $client->id,
            'type' => $content->type,
            'title' => 'Revision: ' . $content->title,
            'topic' => $validated['feedback'],
            'status' => 'pending',
            'priority' => 'high',
        ]);

        return back()->with('success', 'Change request submitted.');
    }
}