<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PaymentMethod extends Model
{
    protected $fillable = [
        'client_id', 'brand', 'last_four', 'exp_month', 'exp_year', 'holder_name', 'is_default',
    ];

    protected $casts = [
        'is_default' => 'boolean',
    ];

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    public function getMaskedNumberAttribute(): string
    {
        return '•••• •••• •••• ' . $this->last_four;
    }

    public function getExpiryAttribute(): string
    {
        return str_pad($this->exp_month, 2, '0', STR_PAD_LEFT) . '/' . substr($this->exp_year, -2);
    }
}