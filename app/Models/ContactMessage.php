<?php

namespace App\Models;

use App\Models\Concerns\HidesRealDataFromDemo;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class ContactMessage extends Model
{
    use HidesRealDataFromDemo;

    /** Sample messages use this domain; the contact form refuses it. */
    public const SAMPLE_DOMAIN = 'verbena.demo';

    protected static function onlySampleData(Builder $query): void
    {
        $query->where($query->qualifyColumn('email'), 'like', '%'.self::SAMPLE_DOMAIN);
    }

    protected $fillable = [
        'name',
        'email',
        'message',
        'status',
        'read_at',
        'replied_at',
        'ip_address',
    ];

    protected $casts = [
        'read_at' => 'datetime',
        'replied_at' => 'datetime',
    ];

    public function isRead(): bool
    {
        return $this->read_at !== null;
    }

    public function isReplied(): bool
    {
        return $this->replied_at !== null;
    }
}