import { usePage } from '@inertiajs/react';

/** Amounts are in Pakistani rupees: "Rs 2,999". */
export function rs(amount: number | string | null | undefined): string {
    const n = Number(amount ?? 0);
    return `Rs ${Math.round(n).toLocaleString('en-PK')}`;
}

export type PlanPrices = { starter: number; growth: number; premium: number };

/** The monthly plan prices, from config/verbena.php (shared on every page). */
export function usePlanPrices(): PlanPrices {
    const { prices } = usePage().props as { prices?: PlanPrices };
    return prices ?? { starter: 2999, growth: 5999, premium: 11999 };
}
