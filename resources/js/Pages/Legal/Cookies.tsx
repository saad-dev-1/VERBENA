import LegalLayout from '@/Components/LegalLayout';

export default function Cookies() {
    return (
        <LegalLayout title="Cookie Policy" lastUpdated="October 9, 2026">
            <div className="legal-meta">
                This Cookie Policy explains how Verbena uses cookies and similar technologies to keep the Service secure and improve your experience.
            </div>

            <h2>1. What Are Cookies?</h2>
            <p>
                Cookies are small text files that websites store on your browser. They help websites remember your preferences, keep you logged in, and understand how you use the site.
            </p>

            <h2>2. Types of Cookies We Use</h2>

            <h3>Essential Cookies</h3>
            <p>These are required for the Service to work:</p>
            <ul>
                <li><strong>Session cookie:</strong> Keeps you logged in</li>
                <li><strong>CSRF token:</strong> Prevents cross-site attacks</li>
                <li><strong>Remember me:</strong> Keeps you logged in for longer periods</li>
            </ul>

            <h3>Functional Cookies</h3>
            <p>These remember your preferences:</p>
            <ul>
                <li>Dashboard view preferences</li>
                <li>Brand voice settings cache</li>
                <li>Onboarding progress</li>
            </ul>

            <h3>Analytics Cookies</h3>
            <p>These help us understand usage patterns (Google Analytics 4):</p>
            <ul>
                <li>Pages visited</li>
                <li>Time spent on the Service</li>
                <li>Referral source</li>
                <li>Device and browser information</li>
            </ul>

            <h2>3. Third-Party Cookies</h2>
            <p>These services may set cookies when you use Verbena:</p>
            <ul>
                <li><strong>Google Analytics:</strong> Usage analytics</li>
                <li><strong>Stripe:</strong> Payment processing (if enabled)</li>
                <li><strong>Cloudflare:</strong> Security and performance</li>
            </ul>

            <h2>4. Managing Cookies</h2>
            <p>You can control cookies through your browser settings:</p>
            <ul>
                <li><strong>Chrome:</strong> Settings → Privacy → Cookies</li>
                <li><strong>Firefox:</strong> Preferences → Privacy → Cookies</li>
                <li><strong>Safari:</strong> Preferences → Privacy → Cookies</li>
                <li><strong>Edge:</strong> Settings → Privacy → Cookies</li>
            </ul>
            <p>
                Note: Disabling essential cookies will break the Service (you won't be able to log in).
            </p>

            <h2>5. Do Not Track</h2>
            <p>
                We honor "Do Not Track" browser signals for analytics cookies.
            </p>

            <h2>6. Cookie Retention</h2>
            <ul>
                <li><strong>Session cookies:</strong> Deleted when you close browser</li>
                <li><strong>Authentication cookies:</strong> Up to 30 days (if "Remember me" checked)</li>
                <li><strong>Analytics cookies:</strong> Up to 2 years (Google Analytics default)</li>
            </ul>

            <h2>7. Updates</h2>
            <p>
                We may update this Cookie Policy. Material changes will be notified via email.
            </p>

            <h2>8. Contact</h2>
            <p>
                Cookie questions? Email <a href="mailto:sa1717595@gmail.com">sa1717595@gmail.com</a>.
            </p>
        </LegalLayout>
    );
}