<?php

namespace App\Mail;

use App\Models\Client;
use App\Models\ClientUser;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class TeamInvitationMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public ClientUser $invitation,
        public Client $client
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'You\'re invited to join ' . $this->client->company_name . ' on Verbena',
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.team-invitation',
            with: [
                'acceptUrl' => url('/team/accept/' . $this->invitation->invitation_token),
                'invitation' => $this->invitation,
                'client' => $this->client,
            ],
        );
    }
}