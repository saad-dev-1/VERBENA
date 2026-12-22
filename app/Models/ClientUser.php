<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ClientUser extends Model
{
    protected $fillable = [
        'client_id',
        'user_id',
        'email',
        'role',
        'status',
        'invited_by',
        'invitation_token',
        'invited_at',
        'accepted_at',
    ];

    protected $casts = [
        'invited_at' => 'datetime',
        'accepted_at' => 'datetime',
    ];

    // ============================================
    // RELATIONS
    // ============================================

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function inviter(): BelongsTo
    {
        return $this->belongsTo(User::class, 'invited_by');
    }

    // ============================================
    // PERMISSIONS
    // ============================================

    public function canManageTeam(): bool
    {
        return $this->role === 'admin';
    }

    public function canCreateContent(): bool
    {
        return in_array($this->role, ['admin', 'editor'], true);
    }

    public function canEditContent(): bool
    {
        return in_array($this->role, ['admin', 'editor'], true);
    }

    public function canApproveContent(): bool
    {
        return $this->role === 'admin';
    }

    public function canManageBilling(): bool
    {
        return $this->role === 'admin';
    }

    /**
     * NEW — Brand voice management.
     */
    public function canManageBrand(): bool
    {
        return $this->role === 'admin';
    }

    /**
     * NEW — Company profile (name, website).
     */
    public function canManageClientProfile(): bool
    {
        return $this->role === 'admin';
    }

    public function isViewer(): bool
    {
        return $this->role === 'viewer';
    }

    public function isEditor(): bool
    {
        return $this->role === 'editor';
    }

    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    // ============================================
    // INVITATIONS
    // ============================================

    public const INVITATION_DAYS = 7;

    public function invitationExpired(): bool
    {
        return ! $this->invited_at || $this->invited_at->lt(now()->subDays(self::INVITATION_DAYS));
    }

    /** A pending invitation that can still be accepted, or null. */
    public static function openInvitation(mixed $token): ?self
    {
        if (! is_string($token) || $token === '') {
            return null;
        }

        $invitation = self::where('invitation_token', $token)->where('status', 'invited')->with('client')->first();

        return $invitation && ! $invitation->invitationExpired() && $invitation->client ? $invitation : null;
    }

    // ============================================
    // SCOPES
    // ============================================

    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    public function scopeInvited($query)
    {
        return $query->where('status', 'invited');
    }

    // ============================================
    // ROLE LABELS
    // ============================================

    public static function roles(): array
    {
        return [
            'admin' => 'Admin — Full access',
            'editor' => 'Editor — Create & edit content',
            'viewer' => 'Viewer — View only',
        ];
    }
}
