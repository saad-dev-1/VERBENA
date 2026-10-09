<?php

namespace App\Mail;

use App\Models\ContentPiece;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ContentReadyMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public ContentPiece $contentPiece
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: '✨ Your content is ready — ' . $this->contentPiece->title,
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.content-ready',
        );
    }

    public function attachments(): array
    {
        return [];
    }
}