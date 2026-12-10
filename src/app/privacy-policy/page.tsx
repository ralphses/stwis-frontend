import type { Metadata } from 'next';
import { LegalPageLayout } from '@/components/legal/LegalPageLayout';

export const metadata: Metadata = {
  title: 'Privacy Policy | STWIS',
  description: 'How STWIS ENTERPRISE collects, uses, protects, and manages personal information.',
};

export default function PrivacyPolicyPage() {
  return (
    <LegalPageLayout
      eyebrow="STWIS ENTERPRISE"
      title="Privacy Policy"
      intro="This Privacy Policy explains how STWIS ENTERPRISE collects, uses, protects, and manages personal information when you use stwis.com, create an account, place an order, or contact us."
      sections={[
        { id: 'information-we-collect', label: '1. Information we collect' },
        { id: 'how-we-use-your-information', label: '2. How we use your information' },
        { id: 'legal-basis', label: '3. Legal basis' },
        { id: 'sharing-information', label: '4. Sharing information' },
        { id: 'whatsapp-orders', label: '5. WhatsApp orders' },
        { id: 'google-sign-in', label: '6. Google sign-in' },
        { id: 'cookies-and-sessions', label: '7. Cookies and sessions' },
        { id: 'data-retention', label: '8. Data retention' },
        { id: 'your-rights', label: '9. Your rights' },
        { id: 'security', label: '10. Security' },
        { id: 'children', label: '11. Children' },
        { id: 'changes-to-this-policy', label: '12. Changes to this policy' },
        { id: 'contact', label: '13. Contact' },
      ]}
    >
      <p><strong>STWIS ENTERPRISE</strong> (“STWIS”, “we”, “us”, or “our”) operates <a href="https://stwis.com">https://stwis.com</a>, an online marketplace for new and used phones, laptops, desktops, accessories, and related products in Nigeria.</p>

      <h2 id="information-we-collect">1. Information we collect</h2>
      <p>We may collect:</p>
      <ul>
        <li>Name, email address, phone number, and account credentials.</li>
        <li>Delivery address, state, LGA, delivery notes, and contact details.</li>
        <li>Product orders, cart contents, payment method, transaction status, and delivery information.</li>
        <li>Customer support messages, reviews, enquiries, and WhatsApp order information.</li>
        <li>Google account information when you sign in with Google, such as your name, email address, profile image, and Google account identifier.</li>
        <li>Device, browser, IP address, session, security, and usage information.</li>
        <li>Marketing preferences and newsletter subscription details.</li>
      </ul>
      <p>We do not receive or store your full card, bank, or wallet credentials when you use a third-party payment provider. Payments may be processed by providers such as OPay or 9PSB under their own privacy policies.</p>

      <h2 id="how-we-use-your-information">2. How we use your information</h2>
      <p>We use personal information to:</p>
      <ul>
        <li>Create and manage customer accounts.</li>
        <li>Process orders, payments, refunds, returns, and deliveries.</li>
        <li>Verify customers and prevent fraud or abuse.</li>
        <li>Send order, payment, delivery, security, and account notifications.</li>
        <li>Generate and verify delivery OTPs.</li>
        <li>Respond to support requests and complaints.</li>
        <li>Improve our products, services, website, and customer experience.</li>
        <li>Send marketing communications where permitted or where you have subscribed.</li>
        <li>Meet legal, regulatory, accounting, and security obligations.</li>
      </ul>

      <h2 id="legal-basis">3. Legal basis</h2>
      <p>Depending on the purpose, we process information because it is necessary to:</p>
      <ul>
        <li>Perform a contract with you, including processing and delivering an order.</li>
        <li>Comply with a legal or regulatory obligation.</li>
        <li>Protect our legitimate business interests, such as fraud prevention and platform security.</li>
        <li>Obtain your consent, where consent is required.</li>
      </ul>

      <h2 id="sharing-information">4. Sharing information</h2>
      <p>We may share relevant information with:</p>
      <ul>
        <li>Payment providers processing your transaction.</li>
        <li>Delivery partners and dispatch riders fulfilling your order.</li>
        <li>Technology, hosting, email, messaging, analytics, and security service providers.</li>
        <li>Professional advisers, regulators, law-enforcement authorities, or courts where legally required.</li>
        <li>Business successors if STWIS is reorganised, sold, or transferred.</li>
      </ul>
      <p>We do not sell your personal information.</p>

      <h2 id="whatsapp-orders">5. WhatsApp orders</h2>
      <p>If you choose checkout through WhatsApp, your order details may be placed into a WhatsApp message addressed to the configured STWIS order number. You may edit the message before sending it.</p>
      <p>WhatsApp processes information according to its own terms and privacy policy. Do not include sensitive information that is not needed to process your order.</p>

      <h2 id="google-sign-in">6. Google sign-in</h2>
      <p>If you use Google sign-in, Google provides us with the account information permitted by the authentication flow, including your name and email address. We use this information to create or access your STWIS account.</p>
      <p>We do not receive your Google password.</p>

      <h2 id="cookies-and-sessions">7. Cookies and sessions</h2>
      <p>We use cookies and similar technologies to keep you signed in, maintain cart and checkout sessions, protect forms and requests against fraud, remember necessary preferences, and maintain site security.</p>
      <p>Disabling necessary cookies may prevent account, cart, checkout, or payment features from working correctly.</p>

      <h2 id="data-retention">8. Data retention</h2>
      <p>We retain information only for as long as reasonably necessary for the purposes described in this policy, including order fulfilment, customer support, fraud prevention, accounting, legal obligations, and dispute resolution.</p>
      <p>When information is no longer required, we will delete it, anonymise it, or securely restrict access to it where appropriate.</p>

      <h2 id="your-rights">9. Your rights</h2>
      <p>Subject to applicable law, you may request:</p>
      <ul>
        <li>Confirmation of whether we process your personal information.</li>
        <li>Access to your personal information.</li>
        <li>Correction of inaccurate or incomplete information.</li>
        <li>Deletion of information where legally permitted.</li>
        <li>Restriction or objection to certain processing.</li>
        <li>Withdrawal of consent where processing is based on consent.</li>
        <li>Information about recipients and retention periods.</li>
        <li>A copy of your information in an appropriate format.</li>
      </ul>
      <p>To make a request, contact us at <a href="mailto:support@stwis.com">support@stwis.com</a>.</p>
      <p>You may also lodge a complaint with the Nigeria Data Protection Commission where you believe your data protection rights have been violated.</p>

      <h2 id="security">10. Security</h2>
      <p>We use reasonable technical and organisational safeguards to protect personal information. However, no online service can guarantee absolute security.</p>
      <p>You are responsible for protecting your account password and notifying us if you suspect unauthorised access.</p>

      <h2 id="children">11. Children</h2>
      <p>STWIS is not intended for children who cannot legally enter into purchasing contracts. We do not knowingly collect personal information from children for independent purchases.</p>

      <h2 id="changes-to-this-policy">12. Changes to this policy</h2>
      <p>We may update this policy when our services, legal obligations, or data practices change. The updated version will be published on this page with a new effective date.</p>

      <h2 id="contact">13. Contact</h2>
      <p><strong>STWIS ENTERPRISE</strong><br />No 34 Alkali Kongo Plaza,<br />Lafia, Nasarawa State,<br />Nigeria<br /><a href="mailto:support@stwis.com">support@stwis.com</a></p>
    </LegalPageLayout>
  );
}
