<?php

namespace App\Http\Controllers;

use App\Support\ErrorAlerts;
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

        $failed = collect($results)->reject(fn ($r) => $r['ok']);
        if ($failed->isNotEmpty()) {
            ErrorAlerts::send(
                'Daily jobs failed: '.$failed->keys()->implode(', '),
                'cron|'.$failed->keys()->implode(','),
                $failed->map(fn ($r, $command) => "{$command}:\n{$r['output']}")->implode("\n\n"),
            );
        }

        return response()->json($results, $failed->isEmpty() ? 200 : 500);
    }
}
