<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Vite;
use Symfony\Component\HttpFoundation\Response;

/**
 * Browser protections for every response. Scripts run only from this site or
 * with the page's one-time nonce, so injected markup cannot execute.
 */
class SecurityHeaders
{
    public function handle(Request $request, Closure $next): Response
    {
        $nonce = Vite::useCspNonce();
        $response = $next($request);

        $headers = [
            'X-Content-Type-Options' => 'nosniff',
            'X-Frame-Options' => 'DENY',
            'Referrer-Policy' => 'strict-origin-when-cross-origin',
            'Permissions-Policy' => 'camera=(), microphone=(), geolocation=(), payment=()',
            'Cross-Origin-Opener-Policy' => 'same-origin',
        ];

        // The Vite dev server and Laravel's local error page need inline scripts.
        $localOnly = Vite::isRunningHot() || (config('app.debug') && $response->getStatusCode() >= 500);
        if (! $localOnly) {
            $headers['Content-Security-Policy'] = $this->policy($nonce);
        }

        foreach ($headers as $name => $value) {
            // Uploaded files already carry a stricter policy (see PrivateFiles).
            if (! $response->headers->has($name)) {
                $response->headers->set($name, $value);
            }
        }

        if (! headers_sent()) {
            header_remove('X-Powered-By');
        }

        return $response;
    }

    private function policy(string $nonce): string
    {
        $analytics = config('services.ga4.id')
            ? ' https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com'
            : '';

        return implode('; ', [
            "default-src 'self'",
            "script-src 'self' 'nonce-{$nonce}'{$analytics}",
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
            "font-src 'self' data: https://fonts.gstatic.com",
            "img-src 'self' data: blob:{$analytics}",
            "connect-src 'self'{$analytics}",
            "object-src 'none'",
            "base-uri 'self'",
            "form-action 'self'",
            "frame-ancestors 'none'",
        ]);
    }
}
