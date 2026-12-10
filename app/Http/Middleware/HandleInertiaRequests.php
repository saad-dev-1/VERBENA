<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        $impersonating = session('impersonating', false);
        $impersonatingSince = session('impersonating_since');

        if ($impersonating && $impersonatingSince) {
            if (now()->timestamp - $impersonatingSince > 7200) {
                session()->forget(['impersonating', 'impersonator_id', 'impersonating_since']);
                $impersonating = false;
            }
        }

        /** @var \App\Models\User|null $user */
        $user = $request->user();
        $client = $user?->client();
        $role = $user?->clientRole() ?? 'none';

        $can = fn (string $method) => ($user && $client) ? (bool) $user->{$method}($client) : false;

        $permissions = [
            'canManageTeam' => $can('canManageTeam'),
            'canCreateContent' => $can('canCreateContent'),
            'canApproveContent' => $can('canApproveContent'),
            'canManageBilling' => $can('canManageBilling'),
            'canManageBrand' => $can('canManageBrand'),
            'canManageClientProfile' => $can('canManageClientProfile'),
        ];

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user,
                'role' => $role,
                'isAdmin' => (bool) ($user?->is_admin ?? false),
                'permissions' => $permissions,
                // Back-compat: keep the top-level helper that older components may use
                'canManageTeam' => $permissions['canManageTeam'],
            ],
            'impersonating' => $impersonating,
            'contactEmail' => config('verbena.contact_email'),
            'demo' => [
                'enabled' => (bool) config('verbena.demo_enabled'),
                'registration' => (bool) config('verbena.registration_enabled', true),
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
        ];
    }
}