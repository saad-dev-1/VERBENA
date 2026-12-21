<?php

namespace App\Models;

use App\Models\Concerns\HidesRealDataFromDemo;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Referral extends Model
{
    use HidesRealDataFromDemo;

    protected static function onlySampleData(Builder $query): void
    {
        $query->whereIn($query->qualifyColumn('referrer_client_id'), self::demoClientIds());
    }

    protected $fillable = [
        'referrer_client_id',
        'referred_client_id',
        'referred_email',
        'code',
        'commission_rate',
        'commission_months',
        'total_earned',
        'total_paid',
        'first_payment_at',
        'expires_at',
        'status',
    ];

    protected $casts = [
        'commission_rate' => 'decimal:2',
        'total_earned' => 'decimal:2',
        'total_paid' => 'decimal:2',
        'first_payment_at' => 'datetime',
        'expires_at' => 'datetime',
    ];

    // Relations
    public function referrer(): BelongsTo
    {
        return $this->belongsTo(Client::class, 'referrer_client_id');
    }

    public function referred(): BelongsTo
    {
        return $this->belongsTo(Client::class, 'referred_client_id');
    }

    public function commissions(): HasMany
    {
        return $this->hasMany(ReferralCommission::class);
    }

    // Helpers
    public function isPending(): bool
    {
        return $this->status === 'pending';
    }

    public function isActive(): bool
    {
        return $this->status === 'active';
    }

    public function isExpired(): bool
    {
        return $this->status === 'expired';
    }

    public function pendingBalance(): float
    {
        return (float) $this->total_earned - (float) $this->total_paid;
    }

    public function isEligibleForCommission(): bool
    {
        if ($this->status === 'expired' || $this->status === 'cancelled') {
            return false;
        }

        if ($this->expires_at && $this->expires_at->isPast()) {
            return false;
        }

        return true;
    }

    public function monthsRemaining(): ?int
    {
        if (!$this->expires_at) {
            return null;
        }

        return max(0, now()->diffInMonths($this->expires_at, false));
    }

    // Scopes
    public function scopeActive($q)
    {
        return $q->where('status', 'active');
    }

    public function scopePending($q)
    {
        return $q->where('status', 'pending');
    }
}