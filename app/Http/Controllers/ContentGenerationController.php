<?php

namespace App\Http\Controllers;

use App\Jobs\GenerateContentJob;
use App\Models\Client;
use App\Models\ContentPiece;
use App\Models\ContentRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class ContentGenerationController extends Controller
{
    public function store(Request $request)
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

        $contentRequest = ContentRequest::create([
            'client_id' => $client->id,
            'type' => $validated['type'],
            'title' => $validated['title'],
            'topic' => $validated['topic'],
            'keywords' => $validated['keywords'] ?? null,
            'notes' => $validated['notes'] ?? null,
            'priority' => $validated['priority'] ?? 'normal',
            'status' => 'in_progress',
        ]);

        // Dispatch to queue — runs in background
        GenerateContentJob::dispatch($contentRequest, $validated);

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