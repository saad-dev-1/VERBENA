<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * An uploaded file kept in the database (see App\Support\PrivateFiles).
 *
 * @property string $path
 * @property string|null $mime_type
 * @property int $size
 * @property string $contents base64
 */
class StoredFile extends Model
{
    protected $fillable = ['path', 'mime_type', 'size', 'contents'];

    protected $hidden = ['contents'];

    public function bytes(): string
    {
        return (string) base64_decode($this->contents, true);
    }
}
