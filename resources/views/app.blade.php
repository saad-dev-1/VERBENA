<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        @php $meta = array_merge(\App\Support\PageMeta::defaults(), $meta ?? []); @endphp
        <title inertia>{{ $meta['title'] }}</title>
        <meta name="description" inertia content="{{ $meta['description'] }}">
        <meta property="og:site_name" inertia content="Verbena">
        <meta property="og:type" inertia content="{{ $meta['type'] }}">
        <meta property="og:title" inertia content="{{ $meta['title'] }}">
        <meta property="og:description" inertia content="{{ $meta['description'] }}">
        <meta property="og:image" inertia content="{{ $meta['image'] }}">
        <meta property="og:url" inertia content="{{ url()->current() }}">
        <meta name="twitter:card" inertia content="summary_large_image">
        <link rel="canonical" inertia href="{{ url()->current() }}">

        <link rel="icon" href="/favicon.ico" sizes="48x48">
        <link rel="icon" href="/favicon.svg" type="image/svg+xml">
        <link rel="apple-touch-icon" href="/apple-touch-icon.png">
        <link rel="manifest" href="/site.webmanifest">
        <meta name="theme-color" content="#FAFAF8">

        <!-- Verbena Fonts -->
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">

        <!-- Google Analytics 4 -->
        @php $ga4Id = config('services.ga4.id'); @endphp
        @if($ga4Id)
            <script nonce="{{ Vite::cspNonce() }}">
                // Analytics only loads when the browser does not send Do Not Track (see the Cookie Policy).
                if (navigator.doNotTrack !== '1' && window.doNotTrack !== '1') {
                    var ga = document.createElement('script');
                    ga.async = true;
                    ga.src = 'https://www.googletagmanager.com/gtag/js?id={{ $ga4Id }}';
                    document.head.appendChild(ga);
                    window.dataLayer = window.dataLayer || [];
                    window.gtag = function () { dataLayer.push(arguments); };
                    gtag('js', new Date());
                    gtag('config', '{{ $ga4Id }}', {
                        page_path: window.location.pathname,
                    });
                }
            </script>
        @endif

        <!-- Scripts -->
        @routes(nonce: Vite::cspNonce())
        @viteReactRefresh
        @vite(['resources/js/app.tsx', "resources/js/Pages/{$page['component']}.tsx"])
        @inertiaHead
    </head>
    <body class="font-sans antialiased">
        @inertia
    </body>
</html>