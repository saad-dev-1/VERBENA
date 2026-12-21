<?php

namespace App\Models;

use App\Models\Concerns\HidesRealDataFromDemo;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SupportTicket extends Model
{
    use HidesRealDataFromDemo;

    protected $fillable = [
        'client_id', 'subject', 'message', 'status', 'priority',
        'internal_notes', 'satisfaction_rating', 'resolved_at', 'last_reply_at',
    ];

    // Staff notes: only the admin ticket page asks for them.
    protected $hidden = ['internal_notes'];

    protected $casts = [
        'last_reply_at' => 'datetime',
        'resolved_at' => 'datetime',
        'satisfaction_rating' => 'integer',
    ];

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    public function replies(): HasMany
    {
        return $this->hasMany(TicketReply::class)->orderBy('created_at', 'asc');
    }

    public function publicReplies(): HasMany
    {
        return $this->hasMany(TicketReply::class)
            ->where('is_internal', false)
            ->orderBy('created_at', 'asc');
    }
}