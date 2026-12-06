import type { Metadata } from "next";

import { LegalContactDetails, LegalPage, operatorName } from "@/components/legal-page";
import { siteConfig } from "@/config/site";
import { pageOpenGraph } from "@/lib/utils";

const title = "Privacy Policy";
const description = `How ${siteConfig.name} handles personal data when you book online or contact us by WhatsApp or phone, and your rights under UK GDPR.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/privacy-policy" },
  openGraph: pageOpenGraph("/privacy-policy", `${title} | ${siteConfig.name}`, description),
};

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro={`This policy explains how ${siteConfig.name} handles personal data when you contact us to arrange a journey, and the rights you have under UK data protection law (UK GDPR and the Data Protection Act 2018).`}
    >
      <h2>Who we are</h2>
      <p>
        {operatorName} provides airport taxi and transfer services to and from{" "}
        {siteConfig.airport.name}
        {siteConfig.licensed && " as a licensed private hire operator"}. We are the controller of
        the personal data described in this policy.
      </p>

      <h2>This website</h2>
      <p>
        This website does not use cookies or analytics. The address search and quote send the
        addresses you type to our mapping provider to find them and work out the route and fare.
      </p>
      <p>
        When you book online, we receive your journey, name, mobile number, email address and any
        flight number or notes you add. We send them to ourselves by email and WhatsApp so that we
        can carry out your journey, and email you a confirmation. The website itself does not keep a
        database of bookings. If you pay by card, your payment is handled by Stripe on its own
        secure page; we receive your booking details and whether the payment succeeded, never your
        card details.
      </p>
      <p>
        As with any website, our hosting provider may process technical information such as your IP
        address and browser type so that pages can be delivered securely.
      </p>

      <h2>When you contact us</h2>
      <p>
        When you message us on WhatsApp or call us, we receive the details you give us and use them
        to arrange and carry out your journey. These may include:
      </p>
      <ul>
        <li>your name and phone number, and your email address if you give it;</li>
        <li>pickup and drop-off addresses, travel date and time, and flight details;</li>
        <li>number of passengers, luggage and any requests such as child seats;</li>
        <li>the content of the messages you send us.</li>
      </ul>
      <p>
        WhatsApp is operated by a third party under its own terms and privacy policy, which apply to
        your use of WhatsApp. Phone calls are handled by your and our phone network providers.
      </p>

      <h2>Why we use your data and our lawful basis</h2>
      <ul>
        <li>
          <strong>To provide quotes and carry out bookings</strong>: necessary to take steps at your
          request before entering into a contract, and to perform that contract.
        </li>
        <li>
          <strong>To meet any legal or licensing obligations that apply to us</strong>: necessary to
          comply with a legal obligation.
        </li>
        <li>
          <strong>To answer enquiries and handle complaints</strong>: our legitimate interests in
          running our business.
        </li>
      </ul>

      <h2>Who we share your data with</h2>
      <p>We do not sell your personal data. We only share it where needed to run your booking:</p>
      <ul>
        <li>with the driver assigned to your journey;</li>
        <li>
          with service providers that help us run our business, who may only use your data on our
          instructions: our website host, our mapping provider (for the address search and route),
          Stripe (card payments), our email provider (booking emails) and our WhatsApp message
          service (booking alerts to us);
        </li>
        <li>
          with regulators, licensing authorities or the police where we are required to by law.
        </li>
      </ul>
      <p>
        If a service provider processes data outside the UK, we make sure appropriate safeguards are
        in place as required by UK data protection law.
      </p>

      <h2>How long we keep your data</h2>
      <p>
        We keep personal data only for as long as we need it for the purposes described above,
        including any legal or licensing requirements that apply to us. After that it is securely
        deleted.
      </p>

      <h2>Your rights</h2>
      <p>Under UK data protection law you have the right to:</p>
      <ul>
        <li>access the personal data we hold about you;</li>
        <li>have inaccurate data corrected;</li>
        <li>have your data erased in certain circumstances;</li>
        <li>restrict or object to how we use your data in certain circumstances;</li>
        <li>receive your data in a portable format in certain circumstances.</li>
      </ul>
      <p>
        To exercise any of these rights, contact us using the details below. We will respond within
        one month.
      </p>

      <h2>How to contact us</h2>
      <LegalContactDetails />

      <h2>How to complain</h2>
      <p>
        If you are unhappy with how we have handled your data, please contact us first so we can try
        to put it right. You also have the right to complain to the Information Commissioner&apos;s
        Office (ICO), the UK data protection regulator, at{" "}
        <a href="https://ico.org.uk/make-a-complaint/" target="_blank" rel="noopener noreferrer">
          ico.org.uk/make-a-complaint
        </a>
        .
      </p>

      <h2>Changes to this policy</h2>
      <p>
        We may update this policy from time to time. The date at the top of this page shows when it
        was last changed.
      </p>
    </LegalPage>
  );
}
