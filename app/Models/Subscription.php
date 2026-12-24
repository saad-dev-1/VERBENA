<?php

namespace App\Models;

use App\Models\Concerns\HidesRealDataFromDemo;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $client_id
 * @property string $plan
 * @property int $price
 * @property string $status
 * @property \Carbon\Carbon $starts_at
 * @property \Carbon\Carbon|null $renews_at
 * @property \Carbon\Carbon|null $trial_ends_at
 * @property \Carbon\Carbon|null $cancelled_at
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 * @property-read Client $client
 */
class Subscription extends Model
{
    use HidesRealDataFromDemo;

    protected $fillable = [
        'client_id', 'plan', 'price', 'status',
        'starts_at', 'renews_at', 'trial_ends_at', 'cancelled_at',
    ];

    protected $casts = [
        'starts_at' => 'datetime',
        'renews_at' => 'datetime',
        'trial_ends_at' => 'datetime',
        'cancelled_at' => 'datetime',
    ];

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }
}