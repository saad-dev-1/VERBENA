<?php

namespace App\Models;

use App\Models\Concerns\HidesRealDataFromDemo;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Client extends Model
{
    use HidesRealDataFromDemo;

    protected static function onlySampleData(Builder $query): void
    {
        $query->whereIn($query->qualifyColumn('id'), self::demoClientIds());
    }

    protected $fillable = [
        'user_id', 'company_name', 'website', 'industry',
        'brand_tone', 'brand_keywords', 'brand_avoid_words',
        'company_description', 'status',
        'logo_path', 'style_guide_path', 'brand_colors',
    ];

    protected $casts = [
        'brand_colors' => 'array',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function contentPieces(): HasMany
    {
        return $this->hasMany(ContentPiece::class);
    }

    public function contentRequests(): HasMany
    {
        return $this->hasMany(ContentRequest::class);
    }

    public function subscription(): HasMany
    {
        return $this->hasMany(Subscription::class);
    }

    public function invoices(): HasMany
    {
        return $this->hasMany(Invoice::class);
    }

    public function paymentSubmissions(): HasMany
    {
        return $this->hasMany(PaymentSubmission::class);
    }

    public function supportTickets(): HasMany
    {
        return $this->hasMany(SupportTicket::class);
    }

    public function hasLogo(): bool
    {
        return !empty($this->logo_path);
    }

    public function hasStyleGuide(): bool
    {
        return !empty($this->style_guide_path);
    }

    // ============================================
    // TEAM MEMBERS
    // ============================================

    public function teamMembers(): HasMany
    {
        return $this->hasMany(ClientUser::class);
    }

    public function activeMembers(): HasMany
    {
        return $this->hasMany(ClientUser::class)->where('status', 'active');
    }

    public function pendingInvitations(): HasMany
    {
        return $this->hasMany(ClientUser::class)->where('status', 'invited');
    }

    /**
     * The free trial, while the first invoice has not been paid: when it ends,
     * how many days are left, and whether it is over. Null once anything has
     * been paid, and for accounts that never had a trial.
     *
     * @return array{ends_at: string, days_left: int, ended: bool}|null
     */
    public function trial(): ?array
    {
        $subscription = $this->subscription()->where('status', 'active')->whereNotNull('trial_ends_at')->latest('id')->first();

        if (! $subscription || Invoice::where('client_id', $this->id)->where('status', 'paid')->exists()) {
            return null;
        }

        $ends = $subscription->trial_ends_at;

        return [
            'ends_at' => $ends->toIso8601String(),
            'days_left' => max(0, (int) ceil(now()->diffInSeconds($ends, false) / 86400)),
            'ended' => $ends->isPast(),
        ];
    }

    /** The trial is over and nothing has been paid: only billing and support stay open. */
    public function trialEnded(): bool
    {
        return $this->trial()['ended'] ?? false;
    }

    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function isOwnedBy(User $user): bool
    {
        return $this->user_id === $user->id;
    }

    public function hasMember(User $user): bool
    {
        return $this->teamMembers()
            ->where('user_id', $user->id)
            ->where('status', 'active')
            ->exists();
    }

    public static function forUser(?User $user): ?Client
    {
        if (!$user) {
            return null;
        }

        return $user->client();
    }

        public function testimonials(): HasMany
    {
        return $this->hasMany(Testimonial::class);
    }

    public function caseStudies(): HasMany
    {
        return $this->hasMany(CaseStudy::class);
    }

        public function referralsMade(): HasMany
    {
        return $this->hasMany(Referral::class, 'referrer_client_id');
    }

    public function referral(): HasOne
    {
        return $this->hasOne(Referral::class, 'referred_client_id');
    }

        public function ensureReferralCode(): string
    {
        if (!$this->referral_code) {
            $code = self::generateReferralCode();
            $this->update(['referral_code' => $code]);
            $this->referral_code = $code;  // ← refresh local attribute
        }

        return (string) $this->referral_code;
    }

    public static function generateReferralCode(): string
    {
        $alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no confusing chars

        do {
            $code = '';
            for ($i = 0; $i < 8; $i++) {
                $code .= $alphabet[random_int(0, strlen($alphabet) - 1)];
            }
        } while (self::where('referral_code', $code)->exists());

        return $code;
    }
}