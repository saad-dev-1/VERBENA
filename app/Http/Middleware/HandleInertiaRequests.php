<?php

namespace App\Http\Middleware;

use App\Support\Impersonation;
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
            // The client's free trial, for the banner in the app (null when paid or none).
            'trial' => fn () => $user && ! $user->is_admin ? $user->client()?->trial() : null,
            'impersonating' => Impersonation::active(),
            'contactEmail' => config('verbena.contact_email'),
            // Monthly plan prices in rupees, for the pricing pages and billing.
            'prices' => collect(config('verbena.plans'))->map(fn ($plan) => (int) $plan['price']),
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