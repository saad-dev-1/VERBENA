<?php

namespace App\Http\Controllers;

use App\Models\SupportTicket;
use App\Models\TicketReply;
use App\Support\PrivateFiles;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class SupportTicketController extends Controller
{
    public function index()
    {
        /** @var \App\Models\User $user */
        $user = Auth::user();
        $client = $user->client();

        $tickets = $client
            ? SupportTicket::where('client_id', $client->id)
                ->withCount('replies')
                ->latest('last_reply_at')
                ->latest()
                ->get()
            : collect();

        return Inertia::render('Support', [
            'tickets' => $tickets,
        ]);
    }

    public function create()
    {
        return Inertia::render('SupportCreate');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'subject' => 'required|string|max:255',
            'message' => 'required|string|max:5000',
            'priority' => 'nullable|in:low,normal,high,urgent',
        ]);

        /** @var \App\Models\User $user */
        $user = Auth::user();
        $client = $user->client();

        if (!$client) {
            return back()->withErrors(['error' => 'Client profile not found.']);
        }

        $ticket = SupportTicket::create([
            'client_id' => $client->id,
            'subject' => $validated['subject'],
            'message' => $validated['message'],
            'priority' => $validated['priority'] ?? 'normal',
            'status' => 'open',
            'last_reply_at' => now(),
        ]);

        return redirect()
            ->route('support.show', $ticket->id)
            ->with('success', 'Ticket created. Our team will reply shortly.');
    }

    public function show($id)
    {
        /** @var \App\Models\User $user */
        $user = Auth::user();
        $client = $user->client();

        $ticket = SupportTicket::findOrFail($id);

        if (!$client || $ticket->client_id !== $client->id) {
            abort(403);
        }

        // Load ONLY public replies (hide internal notes from client)
        $ticket->load(['publicReplies.user:id,name']);

        // Rename `public_replies` to `replies` for frontend
        $ticket->setRelation('replies', $ticket->publicReplies);
        $ticket->makeHidden('public_replies');

        return Inertia::render('SupportShow', [
            'ticket' => $ticket,
        ]);
    }

    public function reply(Request $request, $id)
    {
        $validated = $request->validate([
            'message' => 'required|string|max:5000',
            'attachment' => 'nullable|file|max:10240|mimes:pdf,doc,docx,png,jpg,jpeg,gif,zip,txt',
        ]);

        /** @var \App\Models\User $user */
        $user = Auth::user();
        $client = $user->client();

        $ticket = SupportTicket::findOrFail($id);

        if (!$client || $ticket->client_id !== $client->id) {
            abort(403);
        }

        $attachmentPath = null;
        $attachmentName = null;

        if ($request->hasFile('attachment')) {
            $file = $request->file('attachment');
            $attachmentName = $file->getClientOriginalName();
            $attachmentPath = PrivateFiles::store($file, 'ticket-attachments/' . $ticket->id, 'attachment');
        }

        TicketReply::create([
            'support_ticket_id' => $ticket->id,
            'user_id' => $user->id,
            'message' => $validated['message'],
            'is_admin' => false,
            'attachment_path' => $attachmentPath,
            'attachment_name' => $attachmentName,
        ]);

        $ticket->update([
            'status' => in_array($ticket->status, ['resolved', 'closed'], true) ? 'open' : $ticket->status,
            'last_reply_at' => now(),
        ]);

        return back()->with('success', 'Reply sent.');
    }

    public function rate(Request $request, $id)
    {
        $validated = $request->validate([
            'rating' => 'required|integer|between:1,5',
        ]);

        /** @var \App\Models\User $user */
        $user = Auth::user();
        $client = $user->client();

        $ticket = SupportTicket::findOrFail($id);

        if (!$client || $ticket->client_id !== $client->id) {
            abort(403);
        }

        $ticket->update(['satisfaction_rating' => $validated['rating']]);

        return back()->with('success', 'Thanks for your feedback!');
    }
}