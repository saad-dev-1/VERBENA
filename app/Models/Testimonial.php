<?php

namespace App\Models;

use App\Models\Concerns\HidesRealDataFromDemo;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Testimonial extends Model
{
    use HidesRealDataFromDemo;

    protected $fillable = [
        'client_id', 'user_id', 'content', 'rating',
        'author_name', 'author_role', 'company_name',
        'status', 'is_featured',
        'reviewed_by', 'reviewed_at', 'rejection_reason',
    ];

    protected $casts = [
        'rating' => 'integer',
        'is_featured' => 'boolean',
        'reviewed_at' => 'datetime',
    ];

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    public function isPending(): bool { return $this->status === 'pending'; }
    public function isApproved(): bool { return $this->status === 'approved'; }
    public function isRejected(): bool { return $this->status === 'rejected'; }

    public function scopeApproved($q) { return $q->where('status', 'approved'); }
    public function scopeFeatured($q) { return $q->where('is_featured', true); }
    public function scopePending($q) { return $q->where('status', 'pending'); }
}