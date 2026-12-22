<?php

use App\Http\Middleware\AdminMiddleware;
use App\Http\Middleware\DemoReadOnly;
use App\Http\Middleware\EndExpiredImpersonation;
use App\Http\Middleware\EnsureClientPermission;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\SecurityHeaders;
use App\Support\ErrorAlerts;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;

$app = Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->append(SecurityHeaders::class);

        // Changing a password signs that account out on every other device.
        $middleware->authenticateSessions();

        $middleware->web(append: [
            EndExpiredImpersonation::class,
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
            DemoReadOnly::class,
        ]);

        $middleware->alias([
            'admin' => AdminMiddleware::class,
            'client.access' => EnsureClientPermission::class,
            'client.permission' => EnsureClientPermission::class,
        ]);

        // Vercel's edge terminates HTTPS and sets X-Forwarded-* itself, so trust
        // it there: URLs come out as https and client IPs are real.
        if (getenv('VERCEL')) {
            $middleware->trustProxies(at: '*');
        }
    })
    ->withExceptions(function (Exceptions $exceptions) {
        // Email the owner about errors on the live site (still logged as well).
        $exceptions->report(function (Throwable $e) {
            ErrorAlerts::exception($e);
        });
    })->create();

// On Vercel only /tmp is writable, so keep compiled views, cache and logs there.
if (getenv('VERCEL')) {
    $storage = '/tmp/storage';
    foreach (['app/private', 'app/public', 'framework/cache/data', 'framework/views', 'framework/sessions', 'logs'] as $dir) {
        if (! is_dir("$storage/$dir")) {
            mkdir("$storage/$dir", 0755, true);
        }
    }
    $app->useStoragePath($storage);
}

return $app;
