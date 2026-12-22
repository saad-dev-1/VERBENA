import '../css/app.css';
import './bootstrap';

import { createInertiaApp, router } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { ToastProvider } from '@/contexts/ToastContext';
import { trackPageView } from '@/lib/analytics';
import { listenForErrors } from '@/lib/reportErrors';
import axios from 'axios';

// Crashes in the browser are emailed to the owner (live build only).
listenForErrors((report: object) => axios.post('/client-errors', report));

const appName = import.meta.env.VITE_APP_NAME || 'Verbena';

// Track page views on EVERY Inertia navigation
router.on('navigate', (event) => {
    const page = (event as any).detail.page;
    const title = (page.props?.title as string) || document.title;
    trackPageView(page.url, title);
});

createInertiaApp({
    title: (title) => (title ? `${title} — ${appName}` : appName),
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.tsx`,
            import.meta.glob('./Pages/**/*.tsx'),
        ),
    setup({ el, App, props }) {
        const root = createRoot(el);

        // Initial page view
        trackPageView(window.location.pathname, appName);

        root.render(
            <ToastProvider>
                <App {...props} />
            </ToastProvider>
        );
    },
    progress: {
        color: '#B8925A',
    },
});