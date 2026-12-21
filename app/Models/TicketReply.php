<?php

namespace App\Models;

use App\Models\Concerns\HidesRealDataFromDemo;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TicketReply extends Model
{
    use HidesRealDataFromDemo;

    protected static function onlySampleData(Builder $query): void
    {
        $query->whereIn($query->qualifyColumn('support_ticket_id'), SupportTicket::query()->select('id'));
    }

    protected $fillable = [
        'support_ticket_id', 'user_id', 'message', 'is_admin',
        'attachment_path', 'attachment_name', 'is_internal',
    ];

    protected $casts = [
        'is_admin' => 'boolean',
        'is_internal' => 'boolean',
    ];

    public function ticket(): BelongsTo
    {
        return $this->belongsTo(SupportTicket::class, 'support_ticket_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function hasAttachment(): bool
    {
        return !empty($this->attachment_path);
    }
}