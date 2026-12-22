<?php

namespace App\Providers;

use App\Support\MigrateOnDeploy;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Mail\Events\MessageSending;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        if (config('verbena.auto_migrate') && ! $this->app->runningInConsole()) {
            MigrateOnDeploy::run();
        }

        if ($this->app->isProduction()) {
            Password::defaults(fn () => Password::min(8)->letters()->numbers());
        }

        // The sample accounts' addresses do not exist: never send them mail.
        Event::listen(MessageSending::class, function (MessageSending $event) {
            $to = collect($event->message->getTo())->map(fn ($a) => strtolower($a->getAddress()));

            return $to->isEmpty() || $to->contains(fn ($email) => ! str_ends_with($email, '.demo')) ? null : false;
        });

        // AI Content Generation — 20 per hour per user
        RateLimiter::for('ai-generation', function (Request $request) {
            return Limit::perHour(20)->by($request->user()?->id ?: $request->ip())
                ->response(function () {
                    return back()->withErrors([
                        'error' => 'You have reached the hourly limit of 20 content requests. Please try again in an hour.',
                    ]);
                });
        });

        // Contact Form — 5 per hour per IP
        RateLimiter::for('contact-form', function (Request $request) {
            return Limit::perHour(5)->by($request->ip())
                ->response(function () {
                    return back()->withErrors([
                        'error' => 'Too many messages. Please try again in an hour.',
                    ]);
                });
        });

        // Login Attempts — 10 per minute per IP
        RateLimiter::for('login', function (Request $request) {
            $email = strtolower(trim((string) $request->string('email')));

            return [
                Limit::perMinute(10)->by('ip:'.$request->ip()),
                // Slows down guessing one account's password from many addresses.
                Limit::perHour(50)->by('email:'.sha1($email)),
            ];
        });

        $tooMany = function () {
            $message = 'Too many attempts. Please wait a little and try again.';

            return back()->withErrors(['error' => $message, 'email' => $message, 'password' => $message, 'current_password' => $message]);
        };

        // Anything that checks a password or a reset link
        RateLimiter::for('sensitive', fn (Request $request) => Limit::perMinute(6)
            ->by($request->user()?->id ?: $request->ip())->response($tooMany));

        // Forms that send email or store files
        RateLimiter::for('submissions', fn (Request $request) => Limit::perHour(40)
            ->by($request->user()?->id ?: $request->ip())->response($tooMany));

        // Registration — 5 per hour per IP
        RateLimiter::for('register', function (Request $request) {
            return Limit::perHour(5)->by($request->ip());
        });
    }
}
