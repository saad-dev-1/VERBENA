import PublicLayout from '@/Layouts/PublicLayout';
import { useContactEmail } from '@/hooks/useContactEmail';
import { Link, useForm, usePage } from '@inertiajs/react';
import { trackContactSubmit } from '@/lib/analytics';
import SEO from '@/Components/SEO';
import PageHero, { Accent } from '@/Components/PageHero';

interface FormFields {
    name: string;
    email: string;
    message: string;
}

export default function Contact() {
    const email = useContactEmail();
    const { flash } = usePage().props as any;
    const { data, setData, post, processing, errors, reset } = useForm<FormFields>({
        name: '',
        email: '',
        message: '',
    });

    const formErrors = errors as Record<string, string>;

        const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/contact', {
            preserveScroll: true,
            onSuccess: () => {
                trackContactSubmit();
                reset();
            },
        });
    };

    return (
        <PublicLayout>
            <SEO
                title="Contact — Book a Free Content Audit"
                description="Book a free 30-minute content audit. No pitch, no pressure."
            />

            <PageHero
                eyebrow="Contact"
                title={<>Let's <Accent>talk.</Accent></>}
                subtitle="Tell us about your business and what you want your content to do. We reply within one working day."
                aside={
                    <div className="ml-auto max-w-[360px] space-y-3">
                        {[
                            { k: 'Reply time', v: 'Within 24 hours' },
                            { k: 'Working hours', v: 'Mon–Fri, 9am–6pm PKT' },
                            { k: 'First call', v: '30 minutes, no pitch' },
                        ].map((row) => (
                            <div key={row.k} className="flex items-center justify-between gap-6 border border-verbena-cream/10 bg-verbena-cream/[0.03] rounded-lg px-5 py-4">
                                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-verbena-gold">{row.k}</span>
                                <span className="font-serif text-lg text-verbena-cream">{row.v}</span>
                            </div>
                        ))}
                    </div>
                }
            />

            {/* Form */}
            <section className="bg-verbena-surface">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16">
                        <div>
                            <h2 className="font-serif text-3xl md:text-4xl text-verbena-text mb-4 md:mb-6">
                                Send a message.
                            </h2>
                            <p className="text-sm md:text-base text-verbena-muted mb-6 md:mb-8">
                                We respond within 24 hours. Working hours: Mon-Fri, 9am-6pm PKT.
                            </p>
                            <div className="space-y-4">
                                <div>
                                    <div className="font-mono text-xs uppercase tracking-widest text-verbena-gold mb-1">
                                        Email
                                    </div>
                                    <a href={`mailto:${email}`} className="text-sm md:text-base text-verbena-text hover:text-verbena-gold transition break-all">
                                        {email}
                                    </a>
                                </div>
                                <div>
                                    <div className="font-mono text-xs uppercase tracking-widest text-verbena-gold mb-1">
                                        Location
                                    </div>
                                    <div className="text-sm md:text-base text-verbena-text">Karachi, Pakistan</div>
                                </div>
                            </div>
                        </div>

                        <div>
                            {flash?.success && (
                                <div className="mb-5 md:mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
                                    ✓ {flash.success}
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-5 md:space-y-6">
                                <div>
                                    <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">
                                        Name
                                    </label>
                                    <input
                                        type="text"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        className="w-full border border-verbena-border rounded px-4 py-3 bg-verbena-bg text-verbena-text focus:border-verbena-gold focus:outline-none transition text-sm md:text-base"
                                    />
                                    {formErrors.name && <div className="text-red-600 text-xs mt-2">{formErrors.name}</div>}
                                </div>

                                <div>
                                    <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">
                                        Email
                                    </label>
                                    <input
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        className="w-full border border-verbena-border rounded px-4 py-3 bg-verbena-bg text-verbena-text focus:border-verbena-gold focus:outline-none transition text-sm md:text-base"
                                    />
                                    {formErrors.email && <div className="text-red-600 text-xs mt-2">{formErrors.email}</div>}
                                </div>

                                <div>
                                    <label className="font-mono text-xs uppercase tracking-widest text-verbena-muted block mb-2">
                                        Message
                                    </label>
                                    <textarea
                                        rows={5}
                                        value={data.message}
                                        onChange={(e) => setData('message', e.target.value)}
                                        className="w-full border border-verbena-border rounded px-4 py-3 bg-verbena-bg text-verbena-text focus:border-verbena-gold focus:outline-none transition resize-none text-sm md:text-base"
                                    />
                                    {formErrors.message && <div className="text-red-600 text-xs mt-2">{formErrors.message}</div>}
                                </div>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="bg-verbena-gold text-verbena-dark px-8 py-3 md:py-4 rounded hover:bg-verbena-gold-dark transition w-full text-sm md:text-base disabled:opacity-50"
                                >
                                    {processing ? 'Sending...' : 'Send Message'}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}