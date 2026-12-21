<?php

namespace App\Http\Controllers;

use App\Mail\NewContactMessageMail;
use App\Models\ContactMessage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class ContactController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => ['required', 'email', 'max:255', 'not_regex:/'.preg_quote(ContactMessage::SAMPLE_DOMAIN, '/').'$/i'],
            'message' => 'required|string|max:5000',
        ]);

        $contactMessage = ContactMessage::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'message' => $validated['message'],
            'status' => 'new',
            'ip_address' => $request->ip(),
        ]);

        // Send email notification to admin
        try {
            Mail::to(config('mail.from.address'))->send(new NewContactMessageMail($contactMessage));
        } catch (\Exception $e) {
            Log::warning('Contact form email failed', ['error' => $e->getMessage()]);
        }

        return back()->with('success', 'Message sent! We will reply within 24 hours.');
    }
}