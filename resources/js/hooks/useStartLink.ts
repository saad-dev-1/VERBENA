import { usePage } from '@inertiajs/react';

/**
 * Where the "get started" buttons on the public site should go. When sign-ups
 * are closed (as on the live demo) they lead to the demo sign-in instead
 * of a register page that only redirects away.
 */
export function useStartLink(): { href: string; label: string; open: boolean } {
    const { demo } = usePage().props as { demo?: { enabled: boolean; registration: boolean } };

    if (demo?.registration ?? true) {
        return { href: '/register', label: 'Start Free Trial', open: true };
    }
    if (demo?.enabled) {
        return { href: '/login', label: 'Try the Live Demo', open: false };
    }
    return { href: '/contact', label: 'Get in Touch', open: false };
}
