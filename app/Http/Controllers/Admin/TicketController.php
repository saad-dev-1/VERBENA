<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Mail\TicketRepliedMail;
use App\Mail\TicketResolvedMail;
use App\Models\SupportTicket;
use App\Models\TicketReply;
use App\Support\PrivateFiles;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Inertia\Inertia;

class TicketController extends Controller
{
    public function tickets()
    {
        $tickets = SupportTicket::with('client')
            ->withCount('replies')
            ->latest('last_reply_at')
            ->latest()
            ->get()
            ->map(function ($ticket) {
                return [
                    'id' => $ticket->id,
                    'subject' => $ticket->subject,
                    'status' => $ticket->status,
                    'priority' => $ticket->priority,
                    'client_name' => $ticket->client?->company_name,
                    'replies_count' => $ticket->replies_count,
                    'last_reply_at' => $ticket->last_reply_at,
                    'created_at' => $ticket->created_at,
                ];
            });

        return Inertia::render('Admin/Tickets', [
            'tickets' => $tickets,
        ]);
    }

    public function ticketShow($id)
    {
        $ticket = SupportTicket::with(['client.user', 'replies.user'])->findOrFail($id);

        return Inertia::render('Admin/TicketShow', [
            'ticket' => $ticket->makeVisible('internal_notes'),
        ]);
    }

    public function ticketReply(Request $request, $id)
    {
        $validated = $request->validate([
            'message' => 'required|string|max:5000',
            'attachment' => 'nullable|file|max:10240|mimes:pdf,doc,docx,png,jpg,jpeg,gif,zip,txt',
            'is_internal' => 'nullable|boolean',
        ]);

        $ticket = SupportTicket::findOrFail($id);

        $attachmentPath = null;
        $attachmentName = null;

        if ($request->hasFile('attachment')) {
            $file = $request->file('attachment');
            $attachmentName = $file->getClientOriginalName();
            $attachmentPath = PrivateFiles::store($file, 'ticket-attachments/'.$ticket->id, 'attachment');
        }

        $isInternal = (bool) ($validated['is_internal'] ?? false);

        $reply = TicketReply::create([
            'support_ticket_id' => $ticket->id,
            'user_id' => Auth::id(),
            'message' => $validated['message'],
            'is_admin' => true,
            'attachment_path' => $attachmentPath,
            'attachment_name' => $attachmentName,
            'is_internal' => $isInternal,
        ]);

        $ticket->update([
            'status' => 'in_progress',
            'last_reply_at' => now(),
        ]);

        if (! $isInternal) {
            $user = $ticket->client?->user;
            if ($user && $user->email) {
                try {
                    Mail::to($user->email)->send(new TicketRepliedMail($ticket, $reply));
                } catch (\Exception $e) {
                    Log::warning('Ticket reply email failed', ['error' => $e->getMessage()]);
                }
            }
        }

        return back()->with('success', $isInternal ? 'Internal note added.' : 'Reply sent to client.');
    }

    public function ticketUpdateStatus(Request $request, $id)
    {
        $validated = $request->validate([
            'status' => 'required|in:open,in_progress,resolved,closed',
        ]);

        $ticket = SupportTicket::findOrFail($id);

        $wasResolved = $ticket->status !== 'resolved' && $validated['status'] === 'resolved';

        $ticket->update([
            'status' => $validated['status'],
            'resolved_at' => $validated['status'] === 'resolved' ? now() : $ticket->resolved_at,
        ]);

        if ($wasResolved) {
            $user = $ticket->client?->user;
            if ($user && $user->email) {
                try {
                    Mail::to($user->email)->send(new TicketResolvedMail($ticket));
                } catch (\Exception $e) {
                    Log::warning('Ticket resolved email failed', ['error' => $e->getMessage()]);
                }
            }
        }

        return back()->with('success', 'Ticket status updated.');
    }

    public function saveInternalNotes(Request $request, $id)
    {
        $validated = $request->validate([
            'internal_notes' => 'nullable|string|max:5000',
        ]);

        $ticket = SupportTicket::findOrFail($id);
        $ticket->update(['internal_notes' => $validated['internal_notes']]);

        return back()->with('success', 'Internal notes saved.');
    }
}
