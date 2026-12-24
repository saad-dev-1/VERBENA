import { Link, usePage } from '@inertiajs/react';

interface Trial {
    ends_at: string;
    days_left: number;
    ended: boolean;
}

/**
 * How much of the free trial is left, shown above every app page until the
 * first invoice is paid. Once the trial is over, only Billing and Support open.
 */
export default function TrialBanner() {
    const { trial } = usePage().props as { trial?: Trial | null };

    if (!trial) return null;

    const ends = new Date(trial.ends_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

    return (
        <div
            className={`text-center text-xs sm:text-sm px-3 py-2 shrink-0 ${
                trial.ended ? 'bg-red-700 text-white' : 'bg-verbena-dark text-verbena-cream'
            }`}
        >
            {trial.ended
                ? 'Your 30-day free trial has ended. Pay your first invoice to keep using Verbena. Your content is safe.'
                : `Free trial: ${trial.days_left} ${trial.days_left === 1 ? 'day' : 'days'} left (until ${ends}). Pay your first invoice any time; the paid month starts when the trial ends.`}{' '}
            <Link href="/billing" className="underline font-medium">
                Go to billing
            </Link>
        </div>
    );
}
