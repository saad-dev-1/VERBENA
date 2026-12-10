import { usePage } from '@inertiajs/react';

/** The public contact address, set by VERBENA_CONTACT_EMAIL on the server. */
export function useContactEmail(): string {
    const { contactEmail } = usePage().props as { contactEmail?: string };
    return contactEmail || 'hello@example.com';
}
