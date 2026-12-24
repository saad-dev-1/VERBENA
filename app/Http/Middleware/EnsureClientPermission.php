<?php

namespace App\Http\Middleware;

use App\Support\Impersonation;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureClientPermission
{
    /**
     * Mapping of permission keyword → User model method name.
     *
     * @var array<string, string>
     */
    protected array $permissionMap = [
        'manage_team'           => 'canManageTeam',
        'create_content'        => 'canCreateContent',
        'approve_content'       => 'canApproveContent',
        'manage_billing'        => 'canManageBilling',
        'manage_brand'          => 'canManageBrand',
        'manage_client_profile' => 'canManageClientProfile',
    ];

    /**
     * Handle an incoming request.
     *
     * Usage:
     *   ->middleware('client.access')                  // user must have a client
     *   ->middleware('client.permission:manage_billing') // + permission check
     */
    public function handle(Request $request, Closure $next, ?string $permission = null): Response
    {
        $user = $request->user();

        if (!$user) {
            abort(403, 'Authentication required.');
        }

        // Super admin bypasses everything (they use /admin panel anyway)
        if ($user->is_admin) {
            return $next($request);
        }

        $client = $user->client();

        if (!$client) {
            abort(403, 'No client account is associated with your profile.');
        }

        // A suspended client can still reach billing and support, nothing else.
        if ($client->status === 'suspended' && ! Impersonation::active() && ! $request->routeIs('billing*', 'support*')) {
            return redirect()->route('support')->with('error', 'Your account is suspended. Please contact support to reactivate it.');
        }

        // The free trial is over and nothing is paid yet: billing and support only.
        if (! Impersonation::active() && ! $request->routeIs('billing*', 'support*', 'profile*', 'logout') && $client->trialEnded()) {
            return redirect()->route('billing')->with('error', 'Your 30-day free trial has ended. Pay your first invoice below to keep using Verbena. Your content is safe.');
        }

        // No permission keyword → just require client access
        if ($permission === null) {
            return $next($request);
        }

        $method = $this->permissionMap[$permission] ?? null;

        if (!$method || !method_exists($user, $method)) {
            abort(500, "Unknown client permission: {$permission}");
        }

        if (!$user->{$method}($client)) {
            abort(403, 'You do not have permission to perform this action.');
        }

        return $next($request);
    }
}