import { usePage } from '@inertiajs/react';

/**
 * While the live demo is on, its case studies are sample stories, so they
 * carry a quiet "Example" mark next to the industry label.
 */
export default function ExampleTag() {
    const { demo } = usePage().props as { demo?: { enabled?: boolean } };
    if (!demo?.enabled) return null;

    return <span className="text-verbena-muted"> · Example</span>;
}
