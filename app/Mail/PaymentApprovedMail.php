<?php

namespace App\Mail;

use App\Models\PaymentSubmission;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class PaymentApprovedMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public PaymentSubmission $submission) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Payment confirmed — ' . ($this->submission->invoice?->invoice_number ?? 'Verbena'),
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.payment-approved',
            with: [
                'submission' => $this->submission,
                'client' => $this->submission->client,
                'invoice' => $this->submission->invoice,
                'billingUrl' => url('/billing'),
            ],
        );
    }
}