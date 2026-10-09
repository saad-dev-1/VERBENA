import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { trackSupportTicketCreated } from '@/lib/analytics';

interface FormFields {
    subject: string;
    message: string;
    priority: string;
}

export default function SupportCreate() {
    const { data, setData, post, processing, errors } = useForm<FormFields>({
        subject: '',
        message: '',
        priority: 'normal',
    });

    const formErrors = errors as Record<string, string>;
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        trackSupportTicketCreated(data.priority);
        post('/support');
    };

    return (
        <AppLayout header={<h1 className="font-serif text-xl sm:text-2xl text-verbena-text">New Ticket</h1>}>
            <Head title="New Ticket — Verbena" />

            <div className="mb-5 md:mb-6 text-sm">
                <Link href="/support" className="text-verbena-muted hover:text-verbena-gold transition">
                    ← Back to Support
                </Link>
            </div>

            <div className="max-w-3xl">
                <div className="mb-6 md:mb-8">
                    <div className="font-mono text-xs uppercase tracking-widest text-verbena-gold mb-2">
                        New Ticket
                    </div>
                    <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl text-verbena-text mb-2">
                        How can we help?
                    </h2>
                    <p className="text-sm md:text-base text-verbena-muted">
                        Our team responds within 24 hours.
                    </p>
                </div>

                {formErrors.error && (
                    <div className="mb-5 md:mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                        {formErrors.error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5 md:space-y-6">
                    <div>
                        <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">
                            Subject
                        </label>
                        <input
                            type="text"
                            value={data.subject}
                            onChange={(e) => setData('subject', e.target.value)}
                            placeholder="e.g., Question about my subscription"
                            className="w-full border border-verbena-border rounded px-4 py-3 bg-verbena-surface text-verbena-text focus:border-verbena-gold focus:outline-none transition text-sm md:text-base"
                        />
                        {formErrors.subject && <div className="text-red-600 text-xs mt-2">{formErrors.subject}</div>}
                    </div>

                    <div>
                        <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">
                            Message
                        </label>
                        <textarea
                            rows={8}
                            value={data.message}
                            onChange={(e) => setData('message', e.target.value)}
                            placeholder="Describe your issue or question in detail..."
                            className="w-full border border-verbena-border rounded px-4 py-3 bg-verbena-surface text-verbena-text focus:border-verbena-gold focus:outline-none transition resize-none text-sm md:text-base"
                        />
                        {formErrors.message && <div className="text-red-600 text-xs mt-2">{formErrors.message}</div>}
                    </div>

                    <div>
                        <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-3">
                            Priority
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 md:gap-3">
                            {[
                                { value: 'low', label: 'Low' },
                                { value: 'normal', label: 'Normal' },
                                { value: 'high', label: 'High' },
                                { value: 'urgent', label: 'Urgent' },
                            ].map((p) => (
                                <button
                                    key={p.value}
                                    type="button"
                                    onClick={() => setData('priority', p.value)}
                                    className={`px-3 md:px-4 py-2.5 md:py-2 rounded text-sm transition ${
                                        data.priority === p.value
                                            ? 'bg-verbena-gold text-verbena-dark'
                                            : 'bg-verbena-surface border border-verbena-border text-verbena-text hover:border-verbena-text'
                                    }`}
                                >
                                    {p.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 md:gap-4 pt-4">
                        <button
                            type="submit"
                            disabled={processing}
                            className="bg-verbena-gold text-verbena-dark px-6 md:px-8 py-3 rounded hover:bg-verbena-gold-dark transition font-medium disabled:opacity-50 text-sm md:text-base"
                        >
                            {processing ? 'Submitting...' : 'Submit Ticket'}
                        </button>
                        <Link
                            href="/support"
                            className="border border-verbena-border text-verbena-text px-6 md:px-8 py-3 rounded hover:border-verbena-text transition text-center text-sm md:text-base"
                        >
                            Cancel
                        </Link>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}