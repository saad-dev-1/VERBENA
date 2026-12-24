import PublicLayout from '@/Layouts/PublicLayout';
import { Link } from '@inertiajs/react';
import SEO from '@/Components/SEO';
import PageHero, { Accent } from '@/Components/PageHero';
import { useStartLink } from '@/hooks/useStartLink';
import { rs, usePlanPrices } from '@/lib/money';

export default function Pricing() {
    const start = useStartLink();
    const prices = usePlanPrices();
    const tiers = [
        {
            name: 'Starter',
            price: rs(prices.starter),
            tagline: 'For small businesses testing content.',
            features: [
                { text: '2 blog posts/month', included: true },
                { text: '10 social posts/month', included: true },
                { text: 'Basic keyword research', included: true },
                { text: 'Email support', included: true },
                { text: 'SEO optimization', included: false },
                { text: 'Monthly reports', included: false },
                { text: 'Priority support', included: false },
            ],
        },
        {
            name: 'Growth',
            price: rs(prices.growth),
            tagline: 'For growing businesses ready to scale.',
            popular: true,
            features: [
                { text: '4 blog posts/month', included: true },
                { text: '20 social posts/month', included: true },
                { text: '2 emails/month', included: true },
                { text: 'SEO optimization', included: true },
                { text: 'Monthly reports', included: true },
                { text: 'Priority support', included: true },
                { text: 'Strategy calls', included: false },
            ],
        },
        {
            name: 'Premium',
            price: rs(prices.premium),
            tagline: 'For businesses that want full coverage.',
            features: [
                { text: '8 blog posts/month', included: true },
                { text: '40 social posts/month', included: true },
                { text: '4 emails/month', included: true },
                { text: 'Full SEO + strategy', included: true },
                { text: 'Bi-weekly reports', included: true },
                { text: 'Dedicated Slack channel', included: true },
                { text: 'Strategy calls', included: true },
            ],
        },
    ];

    return (
        <PublicLayout>
            <SEO
                title="Pricing — Simple, Transparent Content Plans"
                description="30-day free trial. No hidden fees. No long-term contracts. Cancel anytime. Plans from Rs 2,999/month."
                keywords="content pricing, content marketing plans, blog subscription"
            />

            <PageHero
                eyebrow="Pricing"
                centered
                title={<>Simple. <Accent>Transparent.</Accent></>}
                subtitle="Every account starts with a 30-day free trial on Starter, no card needed. Then one monthly price, a set number of pieces, no setup fee. Move up or down a plan whenever you need."
            />

            {/* Pricing Table */}
            <section className="bg-verbena-cream">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
                        {tiers.map((tier, i) => (
                            <div
                                key={i}
                                className={`rounded-lg p-6 md:p-8 flex flex-col ${
                                    tier.popular
                                        ? 'bg-verbena-dark text-verbena-cream border-2 border-verbena-gold relative md:scale-105 md:z-10'
                                        : 'bg-verbena-surface border border-verbena-border'
                                }`}
                            >
                                {tier.popular && (
                                    <div className="absolute -top-3 left-6 md:left-8 bg-verbena-gold text-verbena-dark font-mono text-xs uppercase tracking-widest px-3 py-1 rounded">
                                        Most Popular
                                    </div>
                                )}
                                <div className="font-serif text-xl md:text-2xl mb-2">{tier.name}</div>
                                <div className="flex items-baseline gap-1 mb-3">
                                    <span className="font-serif text-4xl md:text-5xl">{tier.price}</span>
                                    <span className={tier.popular ? 'text-verbena-cream/60 text-sm' : 'text-verbena-muted text-sm'}>/month</span>
                                </div>
                                <p className={`text-xs md:text-sm mb-6 md:mb-8 ${tier.popular ? 'text-verbena-cream/70' : 'text-verbena-muted'}`}>
                                    {tier.tagline}
                                </p>
                                <ul className="space-y-2 md:space-y-3 mb-6 md:mb-8 flex-grow">
                                    {tier.features.map((f, j) => (
                                        <li
                                            key={j}
                                            className={`text-xs md:text-sm flex items-start gap-2 ${!f.included ? 'opacity-30' : ''}`}
                                        >
                                            <span className="text-verbena-gold">{f.included ? '✓' : '×'}</span>
                                            <span className={!f.included ? 'line-through' : ''}>{f.text}</span>
                                        </li>
                                    ))}
                                </ul>
                                <Link
                                    href={start.href}
                                    className={`text-center px-6 py-3 rounded transition text-sm ${
                                        tier.popular
                                            ? 'bg-verbena-gold text-verbena-dark hover:bg-verbena-gold-dark'
                                            : 'bg-verbena-text text-verbena-cream hover:bg-verbena-dark'
                                    }`}
                                >
                                    {start.open ? 'Start 30-Day Free Trial' : start.label}
                                </Link>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* FAQ */}
            <section className="bg-verbena-surface">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
                    <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl text-verbena-text mb-8 md:mb-12 text-center leading-tight">
                        Common questions.
                    </h2>
                    <div className="space-y-5 md:space-y-6">
                        {[
                            { q: 'How does the free trial work?', a: 'Every new account gets 30 days on Starter for free, with no card. Your first invoice is ready from day one: pay it any time, and the paid month starts when the trial ends. If the trial ends unpaid, only Billing and Support stay open until you pay; your content is kept.' },
                            { q: 'Can I cancel anytime?', a: 'Absolutely. No long-term contracts. Cancel anytime, no penalties.' },
                            { q: 'How fast is delivery?', a: 'First batch within 7 days. After that, we follow a monthly schedule.' },
                            { q: 'Do you handle SEO?', a: 'Yes. Full SEO optimization is included in Growth and Premium packages.' },
                            { q: 'Is AI content original?', a: 'Every draft is written fresh from your brief and brand guide, then edited by a person before it reaches you. You approve every piece before it is published.' },
                            { q: 'How do I pay?', a: 'Right now we take manual payments only: Easypaisa or NayaPay. Send the payment, then the transaction reference from the Billing page, and your plan updates as soon as we confirm it. Card payments are coming soon.' },
                            { q: 'Can I change plans?', a: 'Yes. Moving to a smaller plan applies right away. A bigger plan starts once the difference is paid.' },
                            { q: 'Is there a setup fee?', a: 'No. Just the monthly subscription. No hidden charges.' },
                        ].map((item, i) => (
                            <div key={i} className="border-b border-verbena-border pb-5 md:pb-6">
                                <div className="font-semibold text-sm md:text-base text-verbena-text mb-2">{item.q}</div>
                                <div className="text-sm md:text-base text-verbena-muted">{item.a}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}