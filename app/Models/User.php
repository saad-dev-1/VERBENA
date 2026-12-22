<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

#[Fillable([
    'name',
    'email',
    'password',
    'notification_preferences',
    'onboarding_completed_at',
    'welcome_modal_seen',
    'viewed_reports_at',
])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable implements MustVerifyEmail
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    public const DEFAULT_NOTIFICATIONS = [
        'new_content_ready' => true,
        'monthly_reports' => true,
        'weekly_digest' => false,
        'product_updates' => true,
        'marketing_emails' => false,
        'renewal_reminders' => true,
    ];

    public function setEmailAttribute(string $email): void
    {
        $this->attributes['email'] = strtolower(trim($email));
    }

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_admin' => 'boolean',
            'is_demo' => 'boolean',
            'notification_preferences' => 'array',
            'onboarding_completed_at' => 'datetime',
            'welcome_modal_seen' => 'boolean',
            'viewed_reports_at' => 'datetime',
        ];
    }

    public function wantsNotification(string $key): bool
    {
        $prefs = $this->notification_preferences ?? [];
        $defaults = self::DEFAULT_NOTIFICATIONS;

        return $prefs[$key] ?? $defaults[$key] ?? false;
    }

    public function allNotificationPreferences(): array
    {
        return array_merge(self::DEFAULT_NOTIFICATIONS, $this->notification_preferences ?? []);
    }

    public function hasCompletedOnboarding(): bool
    {
        return $this->onboarding_completed_at !== null;
    }

    /**
     * Get the client this user is associated with.
     * Checks both ownership (clients.user_id) and team membership (client_users).
     */
    public function client(): ?Client
    {
        return once(function () {
            $ownedClient = Client::where('user_id', $this->id)->first();
            if ($ownedClient) {
                return $ownedClient;
            }

            $membership = ClientUser::where('user_id', $this->id)
                ->where('status', 'active')
                ->first();

            return $membership?->client;
        });
    }

    /**
     * Get this user's role on a client team.
     */
    public function clientRole(): string
    {
        $ownedClient = Client::where('user_id', $this->id)->first();
        if ($ownedClient) {
            return 'owner';
        }

        $membership = ClientUser::where('user_id', $this->id)
            ->where('status', 'active')
            ->first();

        return $membership?->role ?? 'none';
    }

    /**
     * Get the active ClientUser membership for a given client (null if owner or not member).
     */
    protected function membershipFor(Client $client): ?ClientUser
    {
        if ($client->isOwnedBy($this)) {
            return null;
        }

        return ClientUser::where('client_id', $client->id)
            ->where('user_id', $this->id)
            ->where('status', 'active')
            ->first();
    }

    public function canManageTeam(Client $client): bool
    {
        if ($client->isOwnedBy($this)) {
            return true;
        }

        return $this->membershipFor($client)?->canManageTeam() ?? false;
    }

    public function canCreateContent(Client $client): bool
    {
        if ($client->isOwnedBy($this)) {
            return true;
        }

        return $this->membershipFor($client)?->canCreateContent() ?? false;
    }

    public function canApproveContent(Client $client): bool
    {
        if ($client->isOwnedBy($this)) {
            return true;
        }

        return $this->membershipFor($client)?->canApproveContent() ?? false;
    }

    public function canManageBilling(Client $client): bool
    {
        if ($client->isOwnedBy($this)) {
            return true;
        }

        return $this->membershipFor($client)?->canManageBilling() ?? false;
    }

    /**
     * NEW — Brand voice (tone, keywords, logo, style guide, colors).
     * Only owner or client admin.
     */
    public function canManageBrand(Client $client): bool
    {
        if ($client->isOwnedBy($this)) {
            return true;
        }

        return $this->membershipFor($client)?->canManageBrand() ?? false;
    }

    /**
     * NEW — Company profile (name, website).
     * Only owner or client admin.
     */
    public function canManageClientProfile(Client $client): bool
    {
        if ($client->isOwnedBy($this)) {
            return true;
        }

        return $this->membershipFor($client)?->canManageClientProfile() ?? false;
    }

    /**
     * Check if user can access this client (owner or active team member).
     */
    public function canAccessClient(Client $client): bool
    {
        if ($client->user_id === $this->id) {
            return true;
        }

        return ClientUser::where('client_id', $client->id)
            ->where('user_id', $this->id)
            ->where('status', 'active')
            ->exists();
    }
}
