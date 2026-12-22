<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Demo accounts can look at everything but change nothing, so the demo
 * stays tidy for the next visitor. The one exception is asking the AI for
 * a draft, which is the point of the demo; plan limits and the daily
 * reset keep that in check.
 */
class DemoReadOnly
{
    public const MESSAGE = 'This is a read-only demo, so changes are not saved. Run Verbena locally to try everything.';

    private const ALLOWED = [
        'logout',
        'demo.client',
        'demo.admin',
        'content.generate',
        'requests.generate',
        'client-errors',
        'onboarding.welcomeSeen',
        'onboarding.complete',
    ];

    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user?->is_demo || $request->isMethodSafe() || in_array($request->route()?->getName(), self::ALLOWED, true)) {
            return $next($request);
        }

        if ($request->expectsJson()) {
            return response()->json(['message' => self::MESSAGE], 403);
        }

        return back()->with('error', self::MESSAGE);
    }
}
