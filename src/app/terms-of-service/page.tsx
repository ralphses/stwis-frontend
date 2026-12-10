import type { Metadata } from 'next';
import { LegalPageLayout } from '@/components/legal/LegalPageLayout';

export const metadata: Metadata = {
  title: 'Terms of Service | STWIS',
  description: 'The terms governing use of STWIS and purchases from STWIS ENTERPRISE.',
};

export default function TermsOfServicePage() {
  return (
    <LegalPageLayout
      eyebrow="STWIS ENTERPRISE"
      title="Terms of Service"
      intro="These Terms of Service govern your use of stwis.com and your purchase of products from STWIS ENTERPRISE."
      sections={[
        { id: 'our-products', label: '1. Our products' },
        { id: 'product-verification', label: '2. Product verification' },
        { id: 'accounts', label: '3. Accounts' },
        { id: 'orders-and-acceptance', label: '4. Orders and acceptance' },
        { id: 'prices-and-payment', label: '5. Prices and payment' },
        { id: 'whatsapp-checkout', label: '6. WhatsApp checkout' },
        { id: 'stock-availability', label: '7. Stock availability' },
        { id: 'delivery', label: '8. Delivery' },
        { id: 'pay-on-delivery', label: '9. Pay on delivery' },
        { id: 'returns-refunds-and-faulty-items', label: '10. Returns, refunds, and faulty items' },
        { id: 'warranty', label: '11. Warranty' },
        { id: 'complaints', label: '12. Complaints' },
        { id: 'intellectual-property', label: '13. Intellectual property' },
        { id: 'prohibited-use', label: '14. Prohibited use' },
        { id: 'disclaimer', label: '15. Disclaimer' },
        { id: 'limitation-of-liability', label: '16. Limitation of liability' },
        { id: 'governing-law', label: '17. Governing law' },
        { id: 'changes-to-these-terms', label: '18. Changes to these Terms' },
        { id: 'contact', label: '19. Contact' },
      ]}
    >
      <p>By using the website, creating an account, placing an order, or using WhatsApp checkout, you agree to these Terms.</p>

      <h2 id="our-products">1. Our products</h2>
      <p>STWIS sells new and used phones, laptops, desktops, accessories, and related products.</p>
      <p>We make reasonable efforts to ensure that product descriptions, images, specifications, prices, stock information, and condition labels are accurate. Product colours and appearance may vary slightly depending on your device or display.</p>
      <p>Used products may show normal signs of previous use. Any known defects or material limitations should be disclosed in the product listing.</p>

      <h2 id="product-verification">2. Product verification</h2>
      <p>We test and verify products before listing them. Verification does not mean that a used product is new or free from every possible defect.</p>
      <p>Customers should review the product description, condition, specifications, included items, warranty information, and price before placing an order.</p>

      <h2 id="accounts">3. Accounts</h2>
      <p>You must provide accurate information when creating an account or placing an order.</p>
      <p>You are responsible for keeping your password confidential, maintaining accurate contact and delivery information, all activity conducted through your account, and informing us promptly of unauthorised account access.</p>
      <p>We may suspend or terminate accounts involved in fraud, abuse, unlawful activity, or repeated order violations.</p>

      <h2 id="orders-and-acceptance">4. Orders and acceptance</h2>
      <p>Adding an item to your cart does not guarantee its availability.</p>
      <p>An order is subject to stock confirmation, customer information validation, payment requirements, and acceptance by STWIS. We may cancel or reject an order where the product is unavailable, the product price or description contains an obvious error, we detect suspected fraud or abuse, delivery cannot reasonably be completed, or the order violates these Terms.</p>
      <p>If we cancel a paid order, we will process an applicable refund through the relevant payment channel.</p>

      <h2 id="prices-and-payment">5. Prices and payment</h2>
      <p>Prices are displayed in Nigerian Naira unless stated otherwise.</p>
      <p>Available payment methods may include OPay, 9PSB, pay on delivery where enabled, and checkout through WhatsApp where enabled.</p>
      <p>Payment channels may be enabled or disabled by STWIS at any time.</p>
      <p>For WhatsApp orders, the order may be created as unpaid until payment is confirmed by STWIS. Payment must be confirmed before the order is fulfilled and before stock is permanently deducted according to our inventory process.</p>

      <h2 id="whatsapp-checkout">6. WhatsApp checkout</h2>
      <p>WhatsApp checkout prepares an editable message containing order and delivery details. The customer remains responsible for reviewing and sending the message.</p>
      <p>An order is not considered confirmed merely because the WhatsApp message was prepared or sent. STWIS may contact the customer to confirm the order, payment, stock, and delivery details.</p>

      <h2 id="stock-availability">7. Stock availability</h2>
      <p>Stock is subject to change until an order is paid for and confirmed.</p>
      <p>We may reject or adjust an order if the requested quantity is no longer available. Customers will be informed where this affects their order.</p>

      <h2 id="delivery">8. Delivery</h2>
      <p>We deliver to supported locations in Nigeria.</p>
      <p>Delivery timing may depend on location, payment confirmation, stock availability, public holidays, courier availability, and the accuracy of the customer’s delivery information.</p>
      <p>The customer must provide a complete and accessible delivery address, valid phone number, state, and LGA.</p>
      <p>A customer may be required to provide a delivery OTP or other confirmation before an order is marked delivered.</p>

      <h2 id="pay-on-delivery">9. Pay on delivery</h2>
      <p>Where pay on delivery is available:</p>
      <ul>
        <li>Payment must be made to the authorised delivery person using the accepted payment method.</li>
        <li>The customer should inspect the package and follow the delivery verification process.</li>
        <li>STWIS may restrict pay on delivery based on location, order value, customer history, product type, or operational risk.</li>
        <li>The order remains subject to stock, delivery, and customer verification requirements.</li>
      </ul>

      <h2 id="returns-refunds-and-faulty-items">10. Returns, refunds, and faulty items</h2>
      <p>Returns and refunds are supported only where an item is genuinely verified to be faulty.</p>
      <p>A customer must contact <a href="mailto:support@stwis.com">support@stwis.com</a> promptly after discovering the suspected fault and provide the order number, a description of the problem, relevant photographs or videos where requested, and any other information reasonably required for inspection.</p>
      <p>STWIS may inspect, test, repair, replace, or refund an item depending on the nature of the verified fault, availability, and applicable law.</p>
      <p>Damage caused by misuse, accidents, liquid exposure, unauthorised repairs, alterations, neglect, normal wear and tear, software changes, or use contrary to product instructions may not qualify.</p>
      <p>Change-of-mind returns, incorrect ordering, compatibility issues, or dissatisfaction with a product that is not faulty may not qualify unless required by applicable law or expressly agreed by STWIS.</p>

      <h2 id="warranty">11. Warranty</h2>
      <p>Brand-new items carry a <strong>one-year warranty</strong>, subject to the product listing and warranty terms.</p>
      <p>The one-year warranty applies only to eligible brand-new items. Used, refurbished, UK-used, or pre-owned items do not automatically carry this warranty unless the relevant product listing expressly states otherwise.</p>
      <p>The warranty does not cover accidental damage, liquid or moisture damage, physical damage, unauthorised repairs or modifications, normal battery degradation, cosmetic wear, damage caused by misuse or negligence, or accessories and consumables unless expressly covered.</p>

      <h2 id="complaints">12. Complaints</h2>
      <p>Customers may submit complaints to <a href="mailto:support@stwis.com">support@stwis.com</a>. We will review complaints fairly and communicate the next steps, which may include verification, inspection, replacement, repair, refund, or further information.</p>

      <h2 id="intellectual-property">13. Intellectual property</h2>
      <p>The STWIS name, logo, website design, text, images, software, and other content belong to STWIS or its licensors and may not be copied, modified, distributed, or used commercially without permission.</p>

      <h2 id="prohibited-use">14. Prohibited use</h2>
      <p>You must not use the website for unlawful purposes, submit false or misleading information, attempt to access another person’s account, interfere with the website or its security, use automated tools to scrape or abuse the service, place fraudulent or speculative orders, or upload malicious code or harmful content.</p>

      <h2 id="disclaimer">15. Disclaimer</h2>
      <p>We aim to keep the website accurate and available, but we do not guarantee that it will always be uninterrupted, error-free, or free of harmful components.</p>
      <p>Nothing in these Terms excludes rights or remedies that cannot legally be excluded under Nigerian law.</p>

      <h2 id="limitation-of-liability">16. Limitation of liability</h2>
      <p>To the extent permitted by law, STWIS will not be liable for indirect, incidental, or consequential losses arising from use of the website or delay in delivery.</p>
      <p>This clause does not limit liability that cannot legally be limited, including liability arising from fraud, intentional misconduct, or legally protected consumer rights.</p>

      <h2 id="governing-law">17. Governing law</h2>
      <p>These Terms are governed by the laws of the Federal Republic of Nigeria.</p>
      <p>Disputes should first be addressed through our customer support process. Nothing prevents a customer from exercising rights available under applicable Nigerian consumer protection law.</p>

      <h2 id="changes-to-these-terms">18. Changes to these Terms</h2>
      <p>We may update these Terms when our services, policies, or legal obligations change. The revised version will be published on this page with a new effective date.</p>

      <h2 id="contact">19. Contact</h2>
      <p><strong>STWIS ENTERPRISE</strong><br />No 34 Alkali Kongo Plaza,<br />Lafia, Nasarawa State,<br />Nigeria<br /><a href="mailto:support@stwis.com">support@stwis.com</a></p>
    </LegalPageLayout>
  );
}
