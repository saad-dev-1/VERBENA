<?php

namespace App\Http\Controllers;

use App\Models\Client;
use App\Models\PaymentSubmission;
use App\Models\TicketReply;
use App\Models\User;
use App\Support\PrivateFiles;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

/**
 * Serves private client documents after checking who is asking:
 * Verbena admins, or members of the client the file belongs to.
 */
class FileController extends Controller
{
    public function paymentProof(PaymentSubmission $submission): Response
    {
        $user = $this->user();
        $client = $submission->client;

        abort_unless(
            $user->is_admin || ($client && $user->canAccessClient($client) && $user->canManageBilling($client)),
            404
        );

        return PrivateFiles::response($submission->proof_path, $submission->proof_original_name);
    }

    public function styleGuide(?Client $client = null): Response
    {
        $user = $this->user();

        if ($client) {
            abort_unless($user->is_admin || $user->canAccessClient($client), 404);
        } else {
            $client = $user->client();
            abort_unless($client, 404);
        }

        return PrivateFiles::response($client->style_guide_path);
    }

    public function logo(?Client $client = null): Response
    {
        $user = $this->user();

        if ($client) {
            abort_unless($user->is_admin || $user->canAccessClient($client), 404);
        } else {
            $client = $user->client();
            abort_unless($client, 404);
        }

        return PrivateFiles::response($client->logo_path);
    }

    public function ticketAttachment(TicketReply $reply): Response
    {
        $user = $this->user();
        $client = $reply->ticket?->client;

        abort_unless(
            $user->is_admin || ($client && ! $reply->is_internal && $user->canAccessClient($client)),
            404
        );

        return PrivateFiles::response($reply->attachment_path, $reply->attachment_name);
    }

    private function user(): User
    {
        /** @var User */
        return Auth::user();
    }
}
