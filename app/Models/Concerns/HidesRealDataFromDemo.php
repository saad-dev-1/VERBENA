<?php

namespace App\Models\Concerns;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Query\Builder as QueryBuilder;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

/**
 * Anyone can open the demo admin panel, so a demo account only ever sees
 * the sample records. Real clients and real contact messages stay hidden
 * on every page, export and file route.
 */
trait HidesRealDataFromDemo
{
    protected static function bootHidesRealDataFromDemo(): void
    {
        static::addGlobalScope('demo', function (Builder $query) {
            if (Auth::user()?->is_demo) {
                static::onlySampleData($query);
            }
        });
    }

    /** By default the record belongs to a client; other models override this. */
    protected static function onlySampleData(Builder $query): void
    {
        $query->whereIn($query->qualifyColumn('client_id'), self::demoClientIds());
    }

    protected static function demoClientIds(): QueryBuilder
    {
        return DB::table('clients')->select('clients.id')
            ->join('users', 'users.id', '=', 'clients.user_id')
            ->where('users.is_demo', true);
    }
}
