<?php

namespace App\Console\Commands;

use App\Support\DatabaseBackup;
use Illuminate\Console\Command;

class RestoreDatabase extends Command
{
    protected $signature = 'verbena:restore {file : A file made by verbena:backup} {--force : Do not ask first}';

    protected $description = 'Replace the data in every table with a backup';

    public function handle(DatabaseBackup $backup): int
    {
        $file = $this->argument('file');
        if (! is_file($file)) {
            $this->error("No such file: {$file}");

            return self::FAILURE;
        }

        if (! $this->option('force') && ! $this->confirm('This deletes the current data in every table in the backup. Continue?')) {
            return self::FAILURE;
        }

        $summary = $backup->restore($file);
        $this->info('Restored '.count($summary).' tables, '.array_sum($summary).' rows.');

        return self::SUCCESS;
    }
}
