<?php

namespace App\Support;

use App\Models\User;
use Illuminate\Support\Facades\Auth;

/** An admin viewing the app as a client, for two hours at most. */
class Impersonation
{
    private const MAX_SECONDS = 7200;

    public static function start(User $client): void
    {
        $adminId = Auth::id();
        Auth::guard('web')->login($client);

        session([
            'impersonator_id' => $adminId,
            'impersonating' => true,
            'impersonating_since' => now()->timestamp,
        ]);
    }

    public static function active(): bool
    {
        return (bool) session('impersonating', false);
    }

    public static function expired(): bool
    {
        return self::active() && now()->timestamp - (int) session('impersonating_since') > self::MAX_SECONDS;
    }

    /** Sign the admin back in; anyone who is no longer an admin is signed out. */
    public static function stop(): bool
    {
        $admin = User::find(session('impersonator_id'));
        self::forget();

        if (! $admin?->is_admin) {
            Auth::guard('web')->logout();
            session()->invalidate();
            session()->regenerateToken();

            return false;
        }

        Auth::guard('web')->login($admin);

        return true;
    }

    public static function forget(): void
    {
        session()->forget(['impersonator_id', 'impersonating', 'impersonating_since']);
    }
}
