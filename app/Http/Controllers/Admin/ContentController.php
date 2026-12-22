<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Client;
use App\Models\ContentPiece;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ContentController extends Controller
{
    public function content(Request $request)
    {
        $query = ContentPiece::with('client');

        if ($request->filled('client_id')) {
            $query->where('client_id', (int) $request->input('client_id'));
        }
        if ($this->textInput($request, 'status', 'all') !== 'all') {
            $query->where('status', $this->textInput($request, 'status'));
        }
        if ($this->textInput($request, 'type', 'all') !== 'all') {
            $query->where('type', $this->textInput($request, 'type'));
        }
        if ($this->textInput($request, 'search') !== '') {
            $query->where('title', 'like', '%'.$this->textInput($request, 'search').'%');
        }

        $content = $query->latest()
            ->get()
            ->map(function ($piece) {
                return [
                    'id' => $piece->id,
                    'title' => $piece->title,
                    'type' => $piece->type,
                    'status' => $piece->status,
                    'word_count' => $piece->word_count,
                    'ai_model' => $piece->ai_model,
                    'client_name' => $piece->client?->company_name,
                    'client_id' => $piece->client_id,
                    'is_public' => $piece->is_public,
                    'created_at' => $piece->created_at,
                ];
            });

        $clients = Client::select('id', 'company_name')->orderBy('company_name')->get();

        return Inertia::render('Admin/Content', [
            'contentItems' => $content,
            'clients' => $clients,
            'filters' => [
                'client_id' => $this->textInput($request, 'client_id'),
                'status' => $this->textInput($request, 'status', 'all'),
                'type' => $this->textInput($request, 'type', 'all'),
                'search' => $this->textInput($request, 'search'),
            ],
        ]);
    }

    public function editContent($id)
    {
        $content = ContentPiece::with('client.user')->findOrFail($id);

        return Inertia::render('Admin/ContentEdit', [
            'content' => $content,
        ]);
    }

    public function updateContent(Request $request, $id)
    {
        $content = ContentPiece::findOrFail($id);

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'body' => 'required|string',
            'status' => 'required|in:draft,review,approved,published',
            'type' => 'required|in:blog,social,email',
        ]);

        $updateData = [
            'title' => $validated['title'],
            'body' => $validated['body'],
            'status' => $validated['status'],
            'type' => $validated['type'],
            'word_count' => str_word_count(strip_tags($validated['body'])),
        ];

        if ($validated['status'] === 'published') {
            $updateData['is_public'] = true;
            $updateData['published_at'] = $content->published_at ?? now();
            if (! $content->slug) {
                $updateData['slug'] = ContentPiece::generateSlug($validated['title'], $content->id);
            }
        } else {
            $updateData['is_public'] = false;
        }

        $content->update($updateData);

        return redirect('/admin/content')->with('success', 'Content updated.');
    }

    public function deleteContent($id)
    {
        $content = ContentPiece::findOrFail($id);
        $title = $content->title;
        $content->delete();

        return back()->with('success', "Content deleted: {$title}");
    }

    public function bulkContentAction(Request $request)
    {
        $validated = $request->validate([
            'ids' => 'required|array|min:1',
            'ids.*' => 'integer|exists:content_pieces,id',
            'action' => 'required|in:delete,publish,approve,unpublish',
        ]);

        $ids = $validated['ids'];
        $action = $validated['action'];
        $count = count($ids);

        switch ($action) {
            case 'delete':
                ContentPiece::whereIn('id', $ids)->delete();
                $msg = "{$count} content piece(s) deleted.";
                break;

            case 'publish':
                foreach (ContentPiece::whereIn('id', $ids)->get() as $piece) {
                    $piece->update([
                        'status' => 'published',
                        'is_public' => true,
                        'slug' => $piece->slug ?? ContentPiece::generateSlug($piece->title, $piece->id),
                        'published_at' => $piece->published_at ?? now(),
                    ]);
                }
                $msg = "{$count} content piece(s) published.";
                break;

            case 'approve':
                ContentPiece::whereIn('id', $ids)->update(['status' => 'approved']);
                $msg = "{$count} content piece(s) approved.";
                break;

            case 'unpublish':
                ContentPiece::whereIn('id', $ids)->update([
                    'status' => 'approved',
                    'is_public' => false,
                ]);
                $msg = "{$count} content piece(s) unpublished.";
                break;

            default:
                $msg = 'No action taken.';
        }

        return back()->with('success', $msg);
    }
}
