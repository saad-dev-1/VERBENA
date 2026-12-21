<?php

namespace App\Http\Middleware;

use App\Support\Impersonation;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EndExpiredImpersonation
{
    public function handle(Request $request, Closure $next): Response
    {
        if (Impersonation::expired()) {
            return redirect(Impersonation::stop() ? '/admin/dashboard' : '/login', 303);
        }

        return $next($request);
    }
}
