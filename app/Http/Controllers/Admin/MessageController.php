<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use Inertia\Inertia;

class MessageController extends Controller
{
    public function messages()
    {
        $messages = ContactMessage::latest()->get()->map(function ($msg) {
            return [
                'id' => $msg->id,
                'name' => $msg->name,
                'email' => $msg->email,
                'message' => $msg->message,
                'status' => $msg->status,
                'is_read' => $msg->read_at !== null,
                'is_replied' => $msg->replied_at !== null,
                'read_at' => $msg->read_at,
                'replied_at' => $msg->replied_at,
                'ip_address' => $msg->ip_address,
                'created_at' => $msg->created_at,
            ];
        });

        $stats = [
            'total' => $messages->count(),
            'unread' => $messages->where('is_read', false)->count(),
            'unreplied' => $messages->where('is_replied', false)->count(),
        ];

        return Inertia::render('Admin/Messages', [
            'messages' => $messages,
            'stats' => $stats,
        ]);
    }

    public function markMessageRead(ContactMessage $message)
    {
        if (! $message->read_at) {
            $message->update(['read_at' => now()]);
        }

        return back()->with('success', 'Message marked as read.');
    }

    public function markMessageReplied(ContactMessage $message)
    {
        $message->update([
            'read_at' => $message->read_at ?? now(),
            'replied_at' => now(),
            'status' => 'replied',
        ]);

        return back()->with('success', 'Message marked as replied.');
    }

    public function deleteMessage(ContactMessage $message)
    {
        $message->delete();

        return back()->with('success', 'Message deleted.');
    }
}
