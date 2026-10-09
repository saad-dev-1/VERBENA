<?php

namespace App\Mail;

use App\Models\PaymentSubmission;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class PaymentSubmittedMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public PaymentSubmission $submission) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: '[Verbena] New payment submission — ' . ($this->submission->invoice?->invoice_number ?? 'N/A'),
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.payment-submitted',
            with: [
                'submission' => $this->submission,
                'client' => $this->submission->client,
                'invoice' => $this->submission->invoice,
                'reviewUrl' => url('/admin/payment-submissions'),
            ],
        );
    }
}