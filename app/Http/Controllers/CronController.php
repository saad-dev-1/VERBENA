<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Throwable;

/**
 * The daily jobs, for hosts without a long-running scheduler. Vercel Cron
 * calls this once a day with "Authorization: Bearer <CRON_SECRET>".
 */
class CronController extends Controller
{
    private const DAILY = [
        'subscriptions:renew' => [],
        'subscriptions:send-reminders' => ['--days' => 3],
        'subscriptions:expire' => [],
        'verbena:backup' => [],
    ];

    public function daily(Request $request): JsonResponse
    {
        $secret = (string) config('verbena.cron_secret');
        abort_unless($secret !== '' && hash_equals('Bearer '.$secret, (string) $request->header('Authorization')), 404);

        set_time_limit(110);

        $results = [];
        foreach (self::DAILY as $command => $options) {
            try {
                $code = Artisan::call($command, $options);
                $results[$command] = ['ok' => $code === 0, 'output' => trim(Artisan::output())];
            } catch (Throwable $e) {
                report($e);
                $results[$command] = ['ok' => false, 'output' => 'Failed; see the log.'];
            }
        }

        return response()->json($results, collect($results)->every('ok') ? 200 : 500);
    }
}
