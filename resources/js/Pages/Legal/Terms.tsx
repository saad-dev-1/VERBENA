import LegalLayout from '@/Components/LegalLayout';
import { useContactEmail } from '@/hooks/useContactEmail';

export default function Terms() {
    const email = useContactEmail();
    return (
        <LegalLayout title="Terms of Service" lastUpdated="December 11, 2026">
            <div className="legal-meta">
                These Terms govern your use of Verbena (the "Service"), operated by Verbena ("we", "us", "our"). By creating an account, you agree to these Terms.
            </div>

            <h2>1. Acceptance of Terms</h2>
            <p>
                By accessing or using Verbena, you confirm that you are at least 18 years old and legally capable of entering into a binding contract. If you are using the Service on behalf of a company, you represent that you have authority to bind that company to these Terms.
            </p>

            <h2>2. The Service</h2>
            <p>
                Verbena provides AI-assisted content creation services, including blog posts, social media content, and email newsletters. Our workflow combines artificial intelligence with human editorial oversight.
            </p>
            <ul>
                <li>Content is generated based on information you provide (brand voice, keywords, topic, etc.)</li>
                <li>All content goes through our editorial pipeline before delivery</li>
                <li>You retain ownership of all content we deliver to you</li>
            </ul>

            <h2>3. Accounts and Billing</h2>
            <p>
                You are responsible for maintaining the confidentiality of your account credentials and for all activity under your account. Subscription fees are invoiced monthly in advance and are non-refundable except as described in our Refund Policy.
            </p>
            <ul>
                <li>Plans start at Rs 2,999/month and are invoiced on the same day each month</li>
                <li>You pay by bank transfer or a supported wallet and submit the transaction reference from your Billing page; a plan or upgrade starts once we confirm the payment</li>
                <li>Each plan includes a set number of blog posts, social posts and emails per month; unused pieces do not carry over</li>
                <li>You may cancel anytime; access continues until the end of your current billing period</li>
                <li>We reserve the right to change pricing with 30 days' notice</li>
            </ul>

            <h2>4. Content Ownership and License</h2>
            <p>
                <strong>You own the content.</strong> All content we generate and deliver to you is your property. You may use it commercially, modify it, or distribute it without attribution.
            </p>
            <p>
                We retain the right to use anonymized aggregate data to improve our service, but we will never share your content or client information with third parties.
            </p>

            <h2>5. Acceptable Use</h2>
            <p>You agree not to use Verbena to:</p>
            <ul>
                <li>Generate content that is illegal, defamatory, or infringes on third-party rights</li>
                <li>Create spam, misleading content, or fake reviews</li>
                <li>Produce content intended to harm individuals or groups</li>
                <li>Violate any applicable laws or regulations</li>
            </ul>
            <p>
                We reserve the right to suspend accounts that violate these guidelines.
            </p>

            <h2>6. AI Disclaimer</h2>
            <p>
                Our content is generated with the assistance of AI models and reviewed by human editors. While we strive for accuracy and quality, we cannot guarantee that AI-generated content is always factually correct. You are responsible for reviewing content before publishing.
            </p>

            <h2>7. Service Availability</h2>
            <p>
                We aim for 99% uptime but do not guarantee uninterrupted service. Scheduled maintenance will be communicated in advance. We are not liable for delays or failures due to circumstances beyond our control.
            </p>

            <h2>8. Limitation of Liability</h2>
            <p>
                To the maximum extent permitted by law, Verbena is not liable for indirect, incidental, or consequential damages arising from your use of the Service. Our total liability is limited to the amount you paid us in the 3 months preceding the claim.
            </p>

            <h2>9. Termination</h2>
            <p>
                You may terminate your account at any time. We may suspend or terminate accounts that violate these Terms. Upon termination, you retain ownership of content already delivered.
            </p>

            <h2>10. Changes to These Terms</h2>
            <p>
                We may update these Terms. Material changes will be communicated via email at least 14 days in advance. Continued use after changes constitutes acceptance.
            </p>

            <h2>11. Governing Law</h2>
            <p>
                These Terms are governed by the laws of Pakistan. Any disputes will be resolved through good-faith negotiation first.
            </p>

            <h2>12. Contact</h2>
            <p>
                Questions about these Terms? Email us at <a href={`mailto:${email}`}>{email}</a>.
            </p>
        </LegalLayout>
    );
}