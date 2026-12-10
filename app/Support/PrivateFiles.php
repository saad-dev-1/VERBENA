<?php

namespace App\Support;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Client documents (payment proofs, style guides, ticket attachments) are
 * kept on the private "local" disk and only reach the browser through a
 * route that checks who is asking. Files uploaded before this change still
 * live on the public disk, so reads fall back to it.
 */
class PrivateFiles
{
    public static function store(UploadedFile $file, string $directory, string $field = 'file'): string
    {
        self::ensureUploadsEnabled($field);

        return $file->store($directory, 'local');
    }

    public static function delete(?string $path): void
    {
        if (! $path) {
            return;
        }

        foreach (['local', 'public'] as $disk) {
            if (Storage::disk($disk)->exists($path)) {
                Storage::disk($disk)->delete($path);
            }
        }
    }

    public static function response(?string $path, ?string $name = null): StreamedResponse
    {
        foreach (['local', 'public'] as $disk) {
            if ($path && Storage::disk($disk)->exists($path)) {
                return Storage::disk($disk)->response($path, $name ?: basename($path), [
                    'X-Content-Type-Options' => 'nosniff',
                    'Content-Security-Policy' => "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox",
                ]);
            }
        }

        abort(404);
    }

    /**
     * Serverless hosts (the Vercel demo) have no lasting disk, so an upload
     * would vanish on the next request. Say so instead of pretending.
     */
    public static function ensureUploadsEnabled(string $field = 'file'): void
    {
        if (! config('verbena.uploads_enabled', true)) {
            throw ValidationException::withMessages([
                $field => 'File uploads are turned off on the live demo. Run Verbena locally to try them.',
            ]);
        }
    }
}
