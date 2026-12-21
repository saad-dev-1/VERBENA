<?php

namespace App\Models;

use App\Models\Concerns\HidesRealDataFromDemo;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

/**
 * @property int $id
 * @property int $client_id
 * @property string $invoice_number
 * @property int $amount
 * @property string|null $plan
 * @property string $status
 * @property \Carbon\Carbon $issued_at
 * @property \Carbon\Carbon|null $paid_at
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 * @property-read Client $client
 */
class Invoice extends Model
{
    use HidesRealDataFromDemo;

    protected $fillable = [
        'client_id',
        'invoice_number',
        'amount',
        'plan',
        'status',
        'issued_at',
        'paid_at',
    ];

    protected $casts = [
        'issued_at' => 'datetime',
        'paid_at' => 'datetime',
    ];

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    public function paymentSubmissions(): HasMany
    {
        return $this->hasMany(PaymentSubmission::class);
    }

    public function isPaid(): bool
    {
        return $this->status === 'paid';
    }

    public function latestPendingSubmission(): ?PaymentSubmission
    {
        return $this->paymentSubmissions()
            ->where('status', 'pending')
            ->latest()
            ->first();
    }

    /** A unique number such as INV-2026-12-007-U4K2 (suffix for extra invoices). */
    public static function newNumber(int $clientId, string $suffix = ''): string
    {
        $base = 'INV-' . now()->format('Y-m') . '-' . str_pad((string) $clientId, 3, '0', STR_PAD_LEFT);

        if ($suffix === '' && ! static::where('invoice_number', $base)->exists()) {
            return $base;
        }

        do {
            $number = $base . '-' . $suffix . Str::upper(Str::random(4));
        } while (static::where('invoice_number', $number)->exists());

        return $number;
    }

    /**
     * When a paid invoice was raised for a plan upgrade, switch the
     * client's subscription to that plan.
     */
    public function applyPaidUpgrade(): void
    {
        if (! $this->plan || ! $this->isPaid()) {
            return;
        }

        $subscription = Subscription::where('client_id', $this->client_id)
            ->whereIn('status', ['active', 'cancelled'])
            ->latest()
            ->first();

        $subscription?->update([
            'plan' => $this->plan,
            'price' => (int) config("verbena.plans.{$this->plan}.price", $subscription->price),
        ]);
    }
}