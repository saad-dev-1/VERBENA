<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class CaseStudy extends Model
{
    protected $fillable = [
        'client_id', 'title', 'slug', 'industry', 'excerpt', 'body',
        'results', 'logo_path', 'cover_image_path',
        'status', 'is_featured', 'published_at',
    ];

    protected $casts = [
        'results' => 'array',
        'is_featured' => 'boolean',
        'published_at' => 'datetime',
    ];

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    public function isPublished(): bool { return $this->status === 'published'; }

    public function scopePublished($q)
    {
        return $q->where('status', 'published')->whereNotNull('published_at');
    }

    public function scopeFeatured($q) { return $q->where('is_featured', true); }

    public static function generateSlug(string $title, ?int $ignoreId = null): string
    {
        $base = Str::slug($title);
        $slug = $base;
        $i = 1;
        while (self::where('slug', $slug)->when($ignoreId, fn($q) => $q->where('id', '!=', $ignoreId))->exists()) {
            $slug = $base . '-' . $i++;
        }
        return $slug;
    }
}