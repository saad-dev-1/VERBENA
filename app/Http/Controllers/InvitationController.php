<?php

namespace App\Http\Controllers;

use App\Models\ClientUser;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class InvitationController extends Controller
{
    /**
     * Show the invitation acceptance page (public).
     */
    public function show($token)
    {
        $invitation = ClientUser::where('invitation_token', $token)
            ->with('client')
            ->first();

        if (!$invitation) {
            return Inertia::render('Team/AcceptInvitation', [
                'error' => 'This invitation link is invalid or has expired.',
            ]);
        }

        if ($invitation->status === 'active') {
            return Inertia::render('Team/AcceptInvitation', [
                'error' => 'This invitation has already been accepted.',
                'alreadyAccepted' => true,
            ]);
        }

        if ($invitation->status === 'removed') {
            return Inertia::render('Team/AcceptInvitation', [
                'error' => 'This invitation has been cancelled by the team.',
            ]);
        }

        if ($invitation->invitationExpired()) {
            return Inertia::render('Team/AcceptInvitation', [
                'error' => 'This invitation has expired. Please ask the team owner to resend it.',
            ]);
        }

        $invitation->load('client.owner');

        return Inertia::render('Team/AcceptInvitation', [
            'invitation' => [
                'token' => $token,
                'email' => $invitation->email,
                'role' => $invitation->role,
                'company' => $invitation->client?->company_name,
                'invited_by' => $invitation->client?->owner?->name,
            ],
            'isLoggedIn' => Auth::check(),
            'currentUserEmail' => Auth::user()?->email,
        ]);
    }

    /**
     * Accept the invitation.
     */
        /**
     * Accept the invitation.
     */
    public function accept(Request $request, $token)
    {
        $invitation = ClientUser::where('invitation_token', $token)
            ->with('client')
            ->firstOrFail();

        if ($invitation->status !== 'invited' || $invitation->invitationExpired()) {
            return redirect('/dashboard')->withErrors(['error' => 'This invitation is no longer valid. Please ask the team owner to resend it.']);
        }

        // If not logged in — user must register or login first
        if (!Auth::check()) {
            session(['pending_invitation_token' => $token]);
            return redirect('/register?invitation='.rawurlencode($token));
        }

        /** @var \App\Models\User $user */
        $user = Auth::user();

        // Email must match the invitation
        if (strtolower($user->email) !== strtolower($invitation->email)) {
            return redirect('/dashboard')->withErrors([
                'error' => 'This invitation is for ' . $invitation->email . '. Please log in with that email.',
            ]);
        }

        // Check if user already owns a client (can't be both owner and member)
        $ownedClient = \App\Models\Client::where('user_id', $user->id)->first();
        if ($ownedClient) {
            return redirect('/dashboard')->withErrors([
                'error' => 'You already own a client account. You cannot join another team.',
            ]);
        }

        // Activate membership
        session()->forget('pending_invitation_token');
        $invitation->update([
            'user_id' => $user->id,
            'status' => 'active',
            'accepted_at' => now(),
            'invitation_token' => null,
        ]);

        return redirect('/dashboard')->with('success', 'Welcome to ' . $invitation->client->company_name . '!');
    }
}