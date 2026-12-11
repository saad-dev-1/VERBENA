<?php

namespace App\Http\Controllers;

use App\Models\BlogPost;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class BlogPostController extends Controller
{
    // ============================================
    // PUBLIC METHODS
    // ============================================

    public function index()
    {
        $posts = BlogPost::where('status', 'published')
            ->latest('published_at')
            ->get()
            ->map(function ($post) {
                return [
                    'id' => $post->id,
                    'title' => $post->title,
                    'slug' => $post->slug,
                    'excerpt' => $post->excerpt,
                    'category' => $post->category,
                    'author_name' => $post->author_name,
                    'published_at' => $post->published_at,
                ];
            });

        return \Inertia\Inertia::render('Blog', [
            'posts' => $posts,
        ]);
    }

    public function show($slug)
    {
        $post = BlogPost::where('slug', $slug)
            ->where('status', 'published')
            ->firstOrFail();

        return \Inertia\Inertia::render('BlogShow', [
            'post' => $post,
        ])->withViewData(['meta' => \App\Support\PageMeta::for($post->title, $post->excerpt, $post->slug)]);
    }

    // ============================================
    // ADMIN METHODS
    // ============================================

    public function adminIndex()
    {
        $posts = BlogPost::latest()->get();

        return \Inertia\Inertia::render('Admin/Blog/Index', [
            'posts' => $posts,
        ]);
    }

    public function adminCreate()
    {
        return \Inertia\Inertia::render('Admin/Blog/Create');
    }

    public function adminStore(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'excerpt' => 'nullable|string|max:500',
            'body' => 'required|string',
            'category' => 'required|string|max:50',
            'author_name' => 'required|string|max:100',
            'status' => 'required|in:draft,published',
        ]);

        BlogPost::create([
            'title' => $validated['title'],
            'slug' => BlogPost::generateSlug($validated['title']),
            'excerpt' => $validated['excerpt'] ?? null,
            'body' => $validated['body'],
            'category' => $validated['category'],
            'author_name' => $validated['author_name'],
            'status' => $validated['status'],
            'published_at' => $validated['status'] === 'published' ? now() : null,
        ]);

        return redirect()->route('admin.blog.index')
            ->with('success', 'Blog post created.');
    }

    public function adminEdit($id)
    {
        $post = BlogPost::findOrFail($id);

        return \Inertia\Inertia::render('Admin/Blog/Edit', [
            'post' => $post,
        ]);
    }

    public function adminUpdate(Request $request, $id)
    {
        $post = BlogPost::findOrFail($id);

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'excerpt' => 'nullable|string|max:500',
            'body' => 'required|string',
            'category' => 'required|string|max:50',
            'author_name' => 'required|string|max:100',
            'status' => 'required|in:draft,published',
        ]);

        $wasDraft = $post->status === 'draft';
        $isPublishing = $wasDraft && $validated['status'] === 'published';

        $post->update([
            'title' => $validated['title'],
            'slug' => $post->slug ?: BlogPost::generateSlug($validated['title'], $post->id),
            'excerpt' => $validated['excerpt'] ?? null,
            'body' => $validated['body'],
            'category' => $validated['category'],
            'author_name' => $validated['author_name'],
            'status' => $validated['status'],
            'published_at' => $isPublishing ? now() : $post->published_at,
        ]);

        return redirect()->route('admin.blog.index')
            ->with('success', 'Blog post updated.');
    }

    public function adminDestroy($id)
    {
        $post = BlogPost::findOrFail($id);
        $post->delete();

        return back()->with('success', 'Blog post deleted.');
    }

    public function adminToggle($id)
    {
        $post = BlogPost::findOrFail($id);

        if ($post->status === 'published') {
            $post->update(['status' => 'draft']);
        } else {
            $post->update([
                'status' => 'published',
                'published_at' => now(),
            ]);
        }

        return back()->with('success', 'Post status updated.');
    }
}