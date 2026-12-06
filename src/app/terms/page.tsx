import type { Metadata } from "next";

import { LegalContactDetails, LegalPage, operatorName } from "@/components/legal-page";
import { siteConfig } from "@/config/site";
import { pageOpenGraph } from "@/lib/utils";
import { MIN_LEAD_TIME_HOURS } from "@/lib/booking-search";

const title = "Terms and Conditions";
const description = `The terms for booking a taxi with ${siteConfig.name}: fares, online booking, payment, changes, cancellations and liability.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/terms" },
  openGraph: pageOpenGraph("/terms", `${title} | ${siteConfig.name}`, description),
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms and Conditions"
      intro={`These terms apply when you book a journey with ${siteConfig.name}. Please read them before you book. Nothing in these terms affects your statutory rights as a consumer.`}
    >
      <h2>About us</h2>
      <p>
        Journeys are provided by {operatorName}
        {siteConfig.licensed && ", a licensed private hire operator,"} operating from{" "}
        {siteConfig.airport.name}.
      </p>

      <h2>Quotes and fares</h2>
      <p>
        Your fare is quoted before you book and is based on the journey as booked. If the journey
        details change, for example a different pickup or drop-off address, extra stops, waiting
        time or more passengers, the fare may change and we will tell you about the change.
      </p>

      <h2>Making a booking</h2>
      <p>
        You can book on this website, by phone or on WhatsApp. Online bookings need at least{" "}
        {MIN_LEAD_TIME_HOURS} hours&apos; notice. A cash booking is confirmed when the confirmation
        screen shows your booking reference; a card booking is confirmed once your payment has gone
        through. We send the confirmation to the email address you give us. Please make sure the
        details you give us are accurate, including flight numbers, passenger numbers, luggage and
        any requests such as child seats, so that we can send a suitable vehicle.
      </p>

      <h2>Changes and cancellations</h2>
      <p>
        You can ask to change or cancel a booking by contacting us by phone or WhatsApp as early as
        possible, quoting your booking reference. Changes and cancellations, including any refund of
        a card payment, are handled as agreed with us.
      </p>

      <h2>Payment</h2>
      <p>
        When you book you choose to pay by card online or in cash to the driver. Card payments are
        taken by Stripe on its secure payment page; we never see or store your card details. The
        price you pay is the price shown when you booked, unless the journey changes as described
        above.
      </p>

      <h2>Waiting time and flight delays</h2>
      <p>
        For airport pickups we monitor your flight and plan your pickup around your actual landing
        time. Waiting time, and how flight delays are handled, are as confirmed at booking.
      </p>

      <h2>Your journey</h2>
      <ul>
        <li>All passengers must wear seatbelts where fitted, as required by law.</li>
        <li>
          Drivers may refuse or end a journey where the safety of the driver, passengers or vehicle
          is put at risk, or where a passenger behaves abusively.
        </li>
        <li>Please check you have all your belongings before leaving the vehicle.</li>
      </ul>

      <h2>Our liability</h2>
      <p>
        We take reasonable care to get you to your destination on time. We are not responsible for
        delays caused by events outside our reasonable control, such as severe traffic, road
        closures, accidents or extreme weather.
      </p>
      <p>
        Nothing in these terms limits or excludes our liability for death or personal injury caused
        by our negligence, for fraud, or for anything else that cannot be limited or excluded under
        the law of England and Wales.
      </p>

      <h2>Complaints</h2>
      <p>
        If something has gone wrong, please contact us as soon as possible so we can look into it.
      </p>
      <LegalContactDetails />

      <h2>Changes to these terms</h2>
      <p>
        We may update these terms from time to time. The terms that apply to your journey are the
        ones published when you made your booking.
      </p>

      <h2>Governing law</h2>
      <p>
        These terms are governed by the law of England and Wales, and disputes will be dealt with by
        the courts of England and Wales. If you live in Scotland or Northern Ireland, you may also
        bring proceedings in your local courts.
      </p>
    </LegalPage>
  );
}
