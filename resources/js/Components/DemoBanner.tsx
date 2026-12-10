import { PageProps } from '@/types';
import { usePage } from '@inertiajs/react';

/** A slim notice shown to visitors signed in to a demo account. */
export default function DemoBanner() {
    const { auth } = usePage<PageProps>().props;

    if (!auth?.user?.is_demo) return null;

    return (
        <div className="bg-verbena-gold text-verbena-dark text-center text-xs sm:text-sm px-3 py-2 shrink-0">
            You are viewing a read-only demo with sample data. Asking the AI for drafts works; other changes are not saved.
        </div>
    );
}
