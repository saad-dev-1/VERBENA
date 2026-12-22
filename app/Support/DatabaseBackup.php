<?php

namespace App\Support;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use RuntimeException;

/**
 * A portable copy of the data: one gzip file with a JSON line per row
 * ({"t": table, "r": row}). Tables are written parents first, so a restore
 * can insert in file order without breaking foreign keys.
 */
class DatabaseBackup
{
    /** Rebuilt on their own; not worth keeping. */
    private const SKIP = ['cache', 'cache_locks', 'sessions', 'jobs', 'job_batches', 'failed_jobs'];

    /** @return array<string, int> rows written per table */
    public function export(string $file): array
    {
        $out = gzopen($file, 'wb6');
        if (! $out) {
            throw new RuntimeException("Cannot write {$file}");
        }

        $summary = [];
        foreach ($this->tables() as $table) {
            $summary[$table] = 0;
            $query = DB::table($table);
            $key = Schema::hasColumn($table, 'id') ? 'id' : null;

            $write = function ($rows) use ($out, $table, &$summary) {
                foreach ($rows as $row) {
                    gzwrite($out, json_encode(['t' => $table, 'r' => (array) $row], JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR)."\n");
                    $summary[$table]++;
                }
            };

            $key ? $query->orderBy($key)->chunkById(200, $write, $key) : $write($query->get());
        }

        gzclose($out);

        return $summary;
    }

    /** @return array<string, int> rows restored per table */
    public function restore(string $file): array
    {
        $in = gzopen($file, 'rb');
        if (! $in) {
            throw new RuntimeException("Cannot read {$file}");
        }

        $rows = [];
        while (($line = gzgets($in)) !== false) {
            if (trim($line) === '') {
                continue;
            }
            $item = json_decode($line, true, 512, JSON_THROW_ON_ERROR);
            $rows[$item['t']][] = $item['r'];
        }
        gzclose($in);

        $tables = array_values(array_intersect($this->tables(), array_keys($rows)));

        DB::transaction(function () use ($tables, $rows) {
            // Children first when emptying, parents first when filling.
            foreach (array_reverse($tables) as $table) {
                DB::table($table)->delete();
            }
            foreach ($tables as $table) {
                foreach (array_chunk($rows[$table], 200) as $chunk) {
                    DB::table($table)->insert($chunk);
                }
            }
        });

        if (DB::getDriverName() === 'pgsql') {
            foreach ($tables as $table) {
                if (Schema::hasColumn($table, 'id')) {
                    DB::statement("SELECT setval(pg_get_serial_sequence(?, 'id'), COALESCE((SELECT MAX(id) FROM \"{$table}\"), 1))", [$table]);
                }
            }
        }

        return array_map('count', array_intersect_key($rows, array_flip($tables)));
    }

    /** Every app table, ordered so each comes after the tables it points to. */
    public function tables(): array
    {
        $schema = DB::getDriverName() === 'pgsql' ? (config('database.connections.pgsql.search_path') ?: 'public') : null;

        $names = collect(Schema::getTables())
            ->filter(fn ($t) => ! $schema || ($t['schema'] ?? $schema) === $schema)
            ->pluck('name')
            ->reject(fn ($name) => in_array($name, self::SKIP, true) || str_starts_with($name, 'sqlite_'))
            ->sort()
            ->values()
            ->all();

        $parents = [];
        foreach ($names as $name) {
            $parents[$name] = collect(Schema::getForeignKeys($name))
                ->pluck('foreign_table')
                ->filter(fn ($p) => $p !== $name && in_array($p, $names, true))
                ->unique()
                ->all();
        }

        $ordered = [];
        $visit = function (string $name, array $path = []) use (&$visit, &$ordered, $parents) {
            if (in_array($name, $ordered, true) || in_array($name, $path, true)) {
                return;
            }
            foreach ($parents[$name] as $parent) {
                $visit($parent, [...$path, $name]);
            }
            $ordered[] = $name;
        };
        foreach ($names as $name) {
            $visit($name);
        }

        return $ordered;
    }
}
