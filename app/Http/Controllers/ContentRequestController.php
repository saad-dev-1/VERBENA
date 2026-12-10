<?php

namespace App\Http\Controllers;

use App\Models\ContentRequest;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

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

    private function authorizeRequest(ContentRequest $contentRequest): void
    {
        /** @var User $user */
        $user = Auth::user();
        $client = $user->client();

        abort_unless($client && $contentRequest->client_id === $client->id, 403);
    }
}
