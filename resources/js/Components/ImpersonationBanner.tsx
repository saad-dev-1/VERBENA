import { Link, usePage } from '@inertiajs/react';
import { Shield } from 'lucide-react';

/** Shown while an admin views the app as a client. */
export default function ImpersonationBanner() {
    const { impersonating } = usePage().props as any;

    if (!impersonating) return null;

    return (
        <div className="bg-red-700 text-white px-3 sm:px-6 py-2 text-xs sm:text-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 shrink-0 z-50">
            <div className="flex items-center gap-2">
                <Shield size={16} className="shrink-0" />
                <span>You are viewing this client's account.</span>
            </div>
            <Link
                href="/admin/stop-impersonating"
                method="post"
                as="button"
                className="underline hover:no-underline font-medium whitespace-nowrap"
            >
                Return to Admin
            </Link>
        </div>
    );
}
