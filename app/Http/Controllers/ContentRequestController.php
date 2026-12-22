<?php

namespace App\Http\Controllers;

use App\Jobs\GenerateContentJob;
use App\Models\ContentRequest;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Inertia\Inertia;
use Throwable;

class ContentRequestController extends Controller
{
    public function index()
    {
        /** @var User $user */
        $user = Auth::user();
        $client = $user->client();

        return Inertia::render('Requests', [
            'requests' => $client
                ? ContentRequest::where('client_id', $client->id)
                    ->select('id', 'type', 'title', 'status', 'priority', 'created_at')
                    ->latest()
                    ->get()
                : collect(),
        ]);
    }

    public function show(ContentRequest $contentRequest)
    {
        $this->authorizeRequest($contentRequest);

        return Inertia::render('RequestShow', [
            'request' => $contentRequest,
            'userEmail' => Auth::user()->email,
        ]);
    }

    /** Polled by the request page while the AI is writing. */
    public function status(ContentRequest $contentRequest)
    {
        $this->authorizeRequest($contentRequest);

        return response()->json([
            'status' => $contentRequest->status,
            'content_piece_id' => $contentRequest->content_piece_id,
            'error_message' => $contentRequest->error_message,
        ]);
    }

    /**
     * Writes the draft for a request that is still waiting. Called by the
     * request page; a lock stops two tabs from writing the same piece.
     */
    public function generate(ContentRequest $contentRequest)
    {
        $this->authorizeRequest($contentRequest);

        if ($contentRequest->is_ai_generated && $contentRequest->status === 'in_progress' && ! $contentRequest->content_piece_id) {
            $lock = Cache::lock("ai-request:{$contentRequest->id}", 150);

            if ($lock->get()) {
                try {
                    set_time_limit(115);
                    $job = new GenerateContentJob($contentRequest, $contentRequest->only(['type', 'title', 'topic', 'keywords', 'notes', 'priority']));

                    try {
                        app()->call([$job, 'handle']);
                    } catch (Throwable $e) {
                        // No queue to retry: the client sees the plain message and can ask again.
                        $job->failed($e);
                    }
                } finally {
                    $lock->release();
                }
            }
        }

        return $this->status($contentRequest->fresh());
    }

    private function authorizeRequest(ContentRequest $contentRequest): void
    {
        /** @var User $user */
        $user = Auth::user();
        $client = $user->client();

        abort_unless($client && $contentRequest->client_id === $client->id, 403);
    }
}
