<?php

namespace App\Console\Commands;

use App\Support\DatabaseBackup;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Mail;
use Throwable;

/**
 * Exports every table to one gzip file and emails it to the owner, so a copy
 * of the data lives outside the database host. Works on Postgres, MySQL and
 * SQLite alike, with no pg_dump needed (Vercel has none).
 */
class BackupDatabase extends Command
{
    protected $signature = 'verbena:backup {--path= : Save the file here instead of emailing it}';

    protected $description = 'Export the database to a gzip file and email it to the owner';

    /** Gmail refuses attachments over 25 MB. */
    private const MAX_ATTACHMENT_BYTES = 20 * 1024 * 1024;

    public function handle(DatabaseBackup $backup): int
    {
        $file = $this->option('path') ?: tempnam(sys_get_temp_dir(), 'verbena-backup-');
        $summary = $backup->export($file);
        $rows = array_sum($summary);
        $this->info('Exported '.count($summary)." tables, {$rows} rows.");

        if ($this->option('path')) {
            return self::SUCCESS;
        }

        $to = config('verbena.backup_email');
        if (! $to) {
            $this->error('No backup address: set BACKUP_NOTIFICATION_EMAIL or MAIL_FROM_ADDRESS.');
            @unlink($file);

            return self::FAILURE;
        }

        $name = 'verbena-backup-'.now()->format('Y-m-d').'.jsonl.gz';
        $size = filesize($file);
        $lines = collect($summary)->map(fn ($n, $t) => "  {$t}: {$n}")->implode("\n");

        try {
            Mail::raw($size <= self::MAX_ATTACHMENT_BYTES
                ? 'Verbena database backup, '.now()->toDayDateTimeString()." UTC.\n\nTables:\n{$lines}\n\nTo restore it: php artisan verbena:restore {$name}"
                : 'The Verbena backup is '.round($size / 1048576, 1).' MB, too large to email. Run `php artisan verbena:backup --path=backup.jsonl.gz` against the live database instead.',
                function ($message) use ($to, $file, $name, $size) {
                    $message->to($to)->subject('Verbena backup '.now()->format('Y-m-d'));
                    if ($size <= self::MAX_ATTACHMENT_BYTES) {
                        $message->attach($file, ['as' => $name, 'mime' => 'application/gzip']);
                    }
                });
        } catch (Throwable $e) {
            report($e);
            $this->error('The backup email could not be sent.');

            return self::FAILURE;
        } finally {
            @unlink($file);
        }

        $this->info('Backup emailed.');

        return self::SUCCESS;
    }
}
