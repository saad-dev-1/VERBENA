<?php

namespace App\Models;

use App\Models\Concerns\HidesRealDataFromDemo;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class ContentPiece extends Model
{
    use HidesRealDataFromDemo;

    protected $fillable = [
        'client_id', 'type', 'title', 'slug', 'excerpt', 'body',
        'word_count', 'status', 'is_public', 'ai_model', 'ai_prompt', 'published_at',
    ];

    protected $hidden = ['ai_prompt'];

    protected $casts = [
        'published_at' => 'datetime',
        'is_public' => 'boolean',
    ];

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    /**
     * Generate a unique slug from title.
     */
    public static function generateSlug(string $title, int $ignoreId = null): string
    {
        $base = Str::slug($title);
        $slug = $base;
        $counter = 1;

        while (static::where('slug', $slug)
            ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
            ->exists()
        ) {
            $slug = $base . '-' . $counter;
            $counter++;
        }

        return $slug;
    }
}