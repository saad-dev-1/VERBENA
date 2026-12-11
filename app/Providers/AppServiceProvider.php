<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        if (config('verbena.auto_migrate') && ! $this->app->runningInConsole()) {
            \App\Support\MigrateOnDeploy::run();
        }

        // AI Content Generation — 20 per hour per user
        RateLimiter::for('ai-generation', function (Request $request) {
            return Limit::perHour(20)->by($request->user()?->id ?: $request->ip())
                ->response(function () {
                    return back()->withErrors([
                        'error' => 'You have reached the hourly limit of 20 content requests. Please try again in an hour.'
                    ]);
                });
        });

        // Contact Form — 5 per hour per IP
        RateLimiter::for('contact-form', function (Request $request) {
            return Limit::perHour(5)->by($request->ip())
                ->response(function () {
                    return back()->withErrors([
                        'error' => 'Too many messages. Please try again in an hour.'
                    ]);
                });
        });

        // Login Attempts — 10 per minute per IP
        RateLimiter::for('login', function (Request $request) {
            return Limit::perMinute(10)->by($request->ip());
        });

        // Registration — 5 per hour per IP
        RateLimiter::for('register', function (Request $request) {
            return Limit::perHour(5)->by($request->ip());
        });
    }
}