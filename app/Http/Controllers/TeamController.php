<?php

namespace App\Http\Controllers;

use App\Mail\TeamInvitationMail;
use App\Models\Client;
use App\Models\ClientUser;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Inertia\Inertia;

class TeamController extends Controller
{
    /**
     * Show team management page (owner/admin only).
     */
    public function index()
    {
        /** @var User $user */
        $user = Auth::user();
        $client = $user->client();

        if (!$client) {
            abort(403, 'No client associated.');
        }

        if (!$user->canManageTeam($client)) {
            abort(403, 'You do not have permission to manage team members.');
        }

        $members = ClientUser::where('client_id', $client->id)
            ->with(['user', 'inviter'])
            ->latest()
            ->get()
            ->map(function ($m) {
                return [
                    'id' => $m->id,
                    'email' => $m->email,
                    'name' => $m->user?->name,
                    'role' => $m->role,
                    'status' => $m->status,
                    'invited_at' => $m->invited_at,
                    'accepted_at' => $m->accepted_at,
                    'invited_by_name' => $m->inviter?->name,
                    'user_id' => $m->user_id,
                ];
            });

        return Inertia::render('Team', [
            'members' => $members,
            'owner' => [
                'name' => $client->owner?->name,
                'email' => $client->owner?->email,
            ],
            'roles' => ClientUser::roles(),
        ]);
    }

    /**
     * Invite a new team member.
     */
    public function invite(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email|max:255',
            'role' => 'required|in:admin,editor,viewer',
        ]);

        /** @var User $user */
        $user = Auth::user();
        $client = $user->client();

        if (!$client || !$user->canManageTeam($client)) {
            abort(403);
        }

        // Can't invite yourself
        if (strtolower($validated['email']) === strtolower($user->email)) {
            return back()->withErrors(['email' => 'You cannot invite yourself.']);
        }

        // Can't invite the owner
        if (strtolower($validated['email']) === strtolower($client->owner?->email)) {
            return back()->withErrors(['email' => 'This person is already the owner.']);
        }

        // Check if already an active member
        $existing = ClientUser::where('client_id', $client->id)
            ->where('email', strtolower($validated['email']))
            ->first();

        if ($existing && $existing->status === 'active') {
            return back()->withErrors(['email' => 'This person is already a team member.']);
        }

        // Check if a user with this email exists
        $invitedUser = User::where('email', strtolower($validated['email']))->first();

        // Create or update invitation
        $invitation = ClientUser::updateOrCreate(
            [
                'client_id' => $client->id,
                'email' => strtolower($validated['email']),
            ],
            [
                'user_id' => $invitedUser?->id,
                'role' => $validated['role'],
                'status' => 'invited',
                'invitation_token' => Str::random(64),
                'invited_by' => $user->id,
                'invited_at' => now(),
                'accepted_at' => null,
            ]
        );

        // Send invitation email
        try {
            Mail::to($validated['email'])->send(new TeamInvitationMail($invitation, $client));
        } catch (\Exception $e) {
            Log::warning('Team invitation email failed', ['error' => $e->getMessage()]);
            return back()->withErrors(['email' => 'Invitation created but email failed to send.']);
        }

        return back()->with('success', 'Invitation sent to ' . $validated['email']);
    }

    /**
     * Change a member's role.
     */
    public function updateRole(Request $request, $id)
    {
        $validated = $request->validate([
            'role' => 'required|in:admin,editor,viewer',
        ]);

        /** @var User $user */
        $user = Auth::user();
        $client = $user->client();

        if (!$client || !$user->canManageTeam($client)) {
            abort(403);
        }

        $member = ClientUser::where('id', $id)
            ->where('client_id', $client->id)
            ->firstOrFail();

        if ($member->status !== 'active') {
            return back()->withErrors(['error' => 'Only active members can have their role changed.']);
        }

        $member->update(['role' => $validated['role']]);

        return back()->with('success', 'Role updated to ' . ucfirst($validated['role']));
    }

    /**
     * Remove a team member.
     */
    public function remove($id)
    {
        /** @var User $user */
        $user = Auth::user();
        $client = $user->client();

        if (!$client || !$user->canManageTeam($client)) {
            abort(403);
        }

        $member = ClientUser::where('id', $id)
            ->where('client_id', $client->id)
            ->firstOrFail();

        $member->update([
            'status' => 'removed',
            'invitation_token' => null,
        ]);

        return back()->with('success', 'Team member removed.');
    }

    /**
     * Resend an invitation.
     */
    public function resend($id)
    {
        /** @var User $user */
        $user = Auth::user();
        $client = $user->client();

        if (!$client || !$user->canManageTeam($client)) {
            abort(403);
        }

        $member = ClientUser::where('id', $id)
            ->where('client_id', $client->id)
            ->firstOrFail();

        if ($member->status !== 'invited') {
            return back()->withErrors(['error' => 'This member is not in invited state.']);
        }

        // Refresh token and timestamp
        $member->update([
            'invitation_token' => Str::random(64),
            'invited_at' => now(),
        ]);

        try {
            Mail::to($member->email)->send(new TeamInvitationMail($member, $client));
        } catch (\Exception $e) {
            Log::warning('Resend invitation failed', ['error' => $e->getMessage()]);
            return back()->withErrors(['error' => 'Failed to send email.']);
        }

        return back()->with('success', 'Invitation resent.');
    }

    /**
     * Cancel a pending invitation.
     */
    public function cancel($id)
    {
        /** @var User $user */
        $user = Auth::user();
        $client = $user->client();

        if (!$client || !$user->canManageTeam($client)) {
            abort(403);
        }

        $member = ClientUser::where('id', $id)
            ->where('client_id', $client->id)
            ->where('status', 'invited')
            ->firstOrFail();

        $member->delete();

        return back()->with('success', 'Invitation cancelled.');
    }
}