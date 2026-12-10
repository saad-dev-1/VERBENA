<?php

namespace App\Http\Controllers;

use App\Models\ContentPiece;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class ContentController extends Controller
{
    public function index()
    {
        /** @var User $user */
        $user = Auth::user();
        $client = $user->client();

        return Inertia::render('Content', [
            'contentItems' => $client
                ? ContentPiece::where('client_id', $client->id)
                    ->select('id', 'title', 'type', 'status', 'word_count', 'created_at')
                    ->latest()
                    ->get()
                : collect(),
        ]);
    }

    public function show(ContentPiece $content)
    {
        /** @var User $user */
        $user = Auth::user();

        if ($user->is_admin) {
            return Inertia::render('ContentDetail', ['content' => $content, 'isAdminView' => true]);
        }

        $client = $user->client();
        abort_unless($client && $content->client_id === $client->id, 403);

        return Inertia::render('ContentDetail', ['content' => $content]);
    }
}
