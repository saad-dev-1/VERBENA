import LegalLayout from '@/Components/LegalLayout';
import { useContactEmail } from '@/hooks/useContactEmail';

export default function Privacy() {
    const email = useContactEmail();
    return (
        <LegalLayout title="Privacy Policy" lastUpdated="December 11, 2026">
            <div className="legal-meta">
                This Privacy Policy explains how Verbena collects, uses, and protects your information. We take your privacy seriously and will never sell your data.
            </div>

            <h2>1. Information We Collect</h2>
            <h3>Information you provide:</h3>
            <ul>
                <li>Name, email address, and password when you register</li>
                <li>Company name, website, and industry details</li>
                <li>Brand voice information (tone, keywords, descriptions)</li>
                <li>Logo, style guides, and brand colors you upload</li>
                <li>Content requests and feedback you provide</li>
                <li>Payment details you submit: the method, transaction reference and any receipt you upload. We never ask for or store card numbers.</li>
            </ul>

            <h3>Information collected automatically:</h3>
            <ul>
                <li>IP address and browser information</li>
                <li>Pages visited and features used</li>
                <li>Time spent on the Service</li>
                <li>Cookies and similar tracking technologies</li>
            </ul>

            <h2>2. How We Use Your Information</h2>
            <p>We use your information to:</p>
            <ul>
                <li>Provide, maintain, and improve the Service</li>
                <li>Generate content that matches your brand voice</li>
                <li>Send service-related communications (content ready, invoices, etc.)</li>
                <li>Respond to your support requests</li>
                <li>Detect and prevent fraud or abuse</li>
                <li>Comply with legal obligations</li>
            </ul>

            <h2>3. AI and Your Content</h2>
            <p>
                <strong>We do not use your content to train AI models.</strong> Content you generate through Verbena belongs to you.
            </p>
            <p>
                Drafts are written with Google's Gemini API. We send it only what a draft needs: your brief, brand voice and, if you uploaded one, your style guide. Google's handling of that data is covered by its Gemini API terms.
            </p>

            <h2>4. Information Sharing</h2>
            <p>We do <strong>not</strong> sell your personal information. We share data only with:</p>
            <ul>
                <li><strong>Service providers:</strong> our AI provider (Google Gemini), hosting (Vercel) and database (Neon), and our email service</li>
                <li><strong>Legal requirements:</strong> When required by law or to protect rights</li>
                <li><strong>Business transfers:</strong> In case of merger or acquisition (with notice)</li>
            </ul>

            <h2>5. Data Security</h2>
            <p>
                We protect your data with:
            </p>
            <ul>
                <li>Encryption in transit (HTTPS/TLS)</li>
                <li>Encrypted passwords (one-way hashing)</li>
                <li>Uploaded receipts, style guides and attachments kept private and served only to signed-in users allowed to see them</li>
                <li>Role-based access: team members only see what their role allows</li>
                <li>Managed hosting on Vercel with a Neon Postgres database</li>
            </ul>

            <h2>6. Data Retention</h2>
            <p>
                We keep your data for as long as your account is active. When you delete your account:
            </p>
            <ul>
                <li>Personal information is deleted within 30 days</li>
                <li>Content delivered to you remains yours (download before deletion)</li>
                <li>Some records may be kept longer if required by law (invoices, tax records)</li>
            </ul>

            <h2>7. Your Rights</h2>
            <p>Depending on your location, you may have the right to:</p>
            <ul>
                <li>Access the personal data we hold about you</li>
                <li>Correct inaccurate information</li>
                <li>Request deletion of your data</li>
                <li>Export your data in portable format</li>
                <li>Opt out of marketing communications</li>
                <li>Object to certain processing activities</li>
            </ul>
            <p>
                To exercise these rights, email <a href={`mailto:${email}`}>{email}</a>.
            </p>

            <h2>8. Cookies</h2>
            <p>
                We use cookies for authentication, security, and analytics. See our <a href="/cookies">Cookie Policy</a> for details.
            </p>

            <h2>9. International Data Transfers</h2>
            <p>
                We operate globally. Your data may be processed in countries other than your own. We ensure appropriate safeguards are in place for such transfers.
            </p>

            <h2>10. Children's Privacy</h2>
            <p>
                Verbena is not intended for children under 18. We do not knowingly collect information from children.
            </p>

            <h2>11. Changes to This Policy</h2>
            <p>
                We may update this Privacy Policy. Material changes will be communicated via email at least 14 days before they take effect.
            </p>

            <h2>12. Contact</h2>
            <p>
                Privacy questions? Email us at <a href={`mailto:${email}`}>{email}</a>.
            </p>
        </LegalLayout>
    );
}