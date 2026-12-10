import LegalLayout from '@/Components/LegalLayout';
import { useContactEmail } from '@/hooks/useContactEmail';

export default function Refund() {
    const email = useContactEmail();
    return (
        <LegalLayout title="Refund Policy" lastUpdated="December 11, 2026">
            <div className="legal-meta">
                We want you to be confident when choosing Verbena. This policy outlines how refunds work for our subscription plans.
            </div>

            <h2>1. Free Content Audit</h2>
            <p>
                We offer a free 30-minute content audit before you commit. This is your opportunity to evaluate our approach and ask questions. We encourage you to use this before subscribing.
            </p>

            <h2>2. Subscription Refunds</h2>
            <p>
                Subscription fees are billed monthly in advance. Due to the nature of our service:
            </p>
            <ul>
                <li><strong>No refunds</strong> for partial months</li>
                <li><strong>No refunds</strong> for content already delivered</li>
                <li><strong>No refunds</strong> for months already billed</li>
            </ul>

            <h2>3. First Month Guarantee</h2>
            <p>
                If you are not satisfied with the first month of service, contact us within 7 days of your first content delivery. We will:
            </p>
            <ul>
                <li>Revise the content until it meets your expectations, or</li>
                <li>Issue a full refund of the first month's fee</li>
            </ul>
            <p>
                This applies only to your first month as a new customer.
            </p>

            <h2>4. Service Failure</h2>
            <p>
                If we fail to deliver content as promised, we will:
            </p>
            <ul>
                <li>Issue a pro-rated credit for the undelivered portion, or</li>
                <li>Extend your subscription by the delay period</li>
            </ul>

            <h2>5. Cancellation</h2>
            <p>
                You can cancel your subscription at any time from your dashboard. Cancellations take effect at the end of your current billing period. No further charges will be made.
            </p>

            <h2>6. How to Request a Refund</h2>
            <p>
                Email <a href={`mailto:${email}`}>{email}</a> with:
            </p>
            <ul>
                <li>Your account email</li>
                <li>Invoice number</li>
                <li>Reason for the refund request</li>
            </ul>
            <p>
                We respond to refund requests within 2 business days.
            </p>

            <h2>7. Processing Time</h2>
            <p>
                Approved refunds are sent within 5-10 business days to the account or wallet you paid from. The exact timing depends on your bank.
            </p>

            <h2>8. Disputes</h2>
            <p>
                If you disagree with our refund decision, please contact us directly. We will do everything we can to resolve the situation fairly.
            </p>

            <h2>9. Contact</h2>
            <p>
                Refund questions? Email <a href={`mailto:${email}`}>{email}</a>.
            </p>
        </LegalLayout>
    );
}