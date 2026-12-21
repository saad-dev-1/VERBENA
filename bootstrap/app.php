<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

$app = Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->append(\App\Http\Middleware\SecurityHeaders::class);

        // Changing a password signs that account out on every other device.
        $middleware->authenticateSessions();

        $middleware->web(append: [
            \App\Http\Middleware\EndExpiredImpersonation::class,
            \App\Http\Middleware\HandleInertiaRequests::class,
            \Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets::class,
            \App\Http\Middleware\DemoReadOnly::class,
        ]);

        $middleware->alias([
            'admin'             => \App\Http\Middleware\AdminMiddleware::class,
            'client.access'     => \App\Http\Middleware\EnsureClientPermission::class,
            'client.permission' => \App\Http\Middleware\EnsureClientPermission::class,
        ]);

        // Vercel's edge terminates HTTPS and sets X-Forwarded-* itself, so trust
        // it there: URLs come out as https and client IPs are real.
        if (getenv('VERCEL')) {
            $middleware->trustProxies(at: '*');
        }
    })
    ->withExceptions(function (Exceptions $exceptions) {
        //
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
