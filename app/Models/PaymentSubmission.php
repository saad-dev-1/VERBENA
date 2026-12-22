<?php

namespace App\Models;

use App\Models\Concerns\HidesRealDataFromDemo;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PaymentSubmission extends Model
{
    use HidesRealDataFromDemo;

    protected $fillable = [
        'client_id',
        'invoice_id',
        'subscription_id',
        'amount',
        'currency',
        'method',
        'reference_number',
        'proof_path',
        'proof_original_name',
        'client_notes',
        'status',
        'reviewed_by',
        'reviewed_at',
        'rejection_reason',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'reviewed_at' => 'datetime',
    ];

    // ============================================
    // RELATIONS
    // ============================================

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    public function invoice(): BelongsTo
    {
        return $this->belongsTo(Invoice::class);
    }

    public function subscription(): BelongsTo
    {
        return $this->belongsTo(Subscription::class);
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    // ============================================
    // HELPERS
    // ============================================

    public function isPending(): bool
    {
        return $this->status === 'pending';
    }

    public function isApproved(): bool
    {
        return $this->status === 'approved';
    }

    public function isRejected(): bool
    {
        return $this->status === 'rejected';
    }

    public function hasProof(): bool
    {
        return ! empty($this->proof_path);
    }

    // ============================================
    // SCOPES
    // ============================================

    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    public function scopeApproved($query)
    {
        return $query->where('status', 'approved');
    }

    public function scopeRejected($query)
    {
        return $query->where('status', 'rejected');
    }

    // ============================================
    // METHOD LABELS
    // ============================================

    public static function methods(): array
    {
        return [
            'bank_transfer' => 'Bank Transfer',
            'raast' => 'Raast',
            'jazzcash' => 'JazzCash',
            'easypaisa' => 'Easypaisa',
            'nayapay' => 'NayaPay',
            'payoneer' => 'Payoneer',
            'wise' => 'Wise',
            'other' => 'Other',
        ];
    }

    public function methodLabel(): string
    {
        return self::methods()[$this->method] ?? ucfirst($this->method);
    }
}
