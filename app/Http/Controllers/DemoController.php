<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Services\DemoStore;
use App\Support\Impersonation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

/**
 * One-click sign-in to the live demo's sample client or admin account.
 */
class DemoController extends Controller
{
    public function client(Request $request, DemoStore $demo)
    {
        return $this->signIn($request, $demo, $demo->clientUser(), route('dashboard'));
    }

    public function admin(Request $request, DemoStore $demo)
    {
        return $this->signIn($request, $demo, $demo->adminUser(), route('admin.dashboard'));
    }

    private function signIn(Request $request, DemoStore $demo, User $user, string $to)
    {
        abort_unless(config('verbena.demo_enabled'), 404);

        $demo->refreshIfStale();

        Impersonation::forget();
        Auth::guard('web')->logout();
        Auth::login($user);
        $request->session()->regenerate();

        return redirect()->to($to);
    }
}
