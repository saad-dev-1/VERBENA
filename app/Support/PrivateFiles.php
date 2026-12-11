<?php

namespace App\Support;

use App\Models\StoredFile;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\Response;

/**
 * Client documents (payment proofs, style guides, ticket attachments, logos)
 * never sit in a public folder: they reach the browser only through a route
 * that checks who is asking.
 *
 * Where they are kept depends on verbena.file_store:
 *  - "disk": the private "local" disk (local development, normal servers)
 *  - "database": the stored_files table, for hosts with no lasting disk
 *    such as Vercel, where a file on disk would vanish after the request.
 *
 * Reads look in the database first, then the local and public disks, so
 * files uploaded under an older setup keep working.
 */
class PrivateFiles
{
    /** Vercel rejects request bodies over 4.5 MB, so keep database uploads under it. */
    public const DATABASE_MAX_BYTES = 4 * 1024 * 1024;

    public static function store(UploadedFile $file, string $directory, string $field = 'file'): string
    {
        self::ensureUploadsEnabled($field);

        if (self::usesDatabase()) {
            if ($file->getSize() > self::DATABASE_MAX_BYTES) {
                throw ValidationException::withMessages([$field => 'Files can be up to 4 MB here.']);
            }

            $path = trim($directory, '/').'/'.$file->hashName();
            StoredFile::create([
                'path' => $path,
                'mime_type' => $file->getMimeType(),
                'size' => $file->getSize(),
                'contents' => base64_encode((string) file_get_contents($file->getRealPath())),
            ]);

            return $path;
        }

        return $file->store($directory, 'local');
    }

    /** The file's bytes, or null when it is missing. */
    public static function get(?string $path): ?string
    {
        if (! $path) {
            return null;
        }

        $stored = StoredFile::where('path', $path)->first();
        if ($stored) {
            return $stored->bytes();
        }

        foreach (['local', 'public'] as $disk) {
            if (Storage::disk($disk)->exists($path)) {
                return Storage::disk($disk)->get($path);
            }
        }

        return null;
    }

    public static function delete(?string $path): void
    {
        if (! $path) {
            return;
        }

        StoredFile::where('path', $path)->delete();

        foreach (['local', 'public'] as $disk) {
            if (Storage::disk($disk)->exists($path)) {
                Storage::disk($disk)->delete($path);
            }
        }
    }

    public static function response(?string $path, ?string $name = null): Response
    {
        $headers = [
            'X-Content-Type-Options' => 'nosniff',
            'Content-Security-Policy' => "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox",
            'Cache-Control' => 'private, max-age=300',
        ];

        $stored = $path ? StoredFile::where('path', $path)->first() : null;
        if ($stored) {
            $filename = str_replace('"', '', $name ?: basename($path));

            return response($stored->bytes(), 200, $headers + [
                'Content-Type' => $stored->mime_type ?: 'application/octet-stream',
                'Content-Disposition' => 'inline; filename="'.$filename.'"',
            ]);
        }

        foreach (['local', 'public'] as $disk) {
            if ($path && Storage::disk($disk)->exists($path)) {
                return Storage::disk($disk)->response($path, $name ?: basename($path), $headers);
            }
        }

        abort(404);
    }

    public static function usesDatabase(): bool
    {
        return config('verbena.file_store') === 'database';
    }

    /** Uploads can still be switched off entirely with UPLOADS_ENABLED=false. */
    public static function ensureUploadsEnabled(string $field = 'file'): void
    {
        if (! config('verbena.uploads_enabled', true)) {
            throw ValidationException::withMessages([
                $field => 'File uploads are turned off on this site.',
            ]);
        }
    }
}
