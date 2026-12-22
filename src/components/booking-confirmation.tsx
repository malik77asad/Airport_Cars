import { CircleCheck } from "lucide-react";

import { CallButton, WhatsAppButton } from "@/components/cta-buttons";
import { siteConfig } from "@/config/site";
import { paymentDescription, vehicleDescription, type Booking } from "@/lib/booking";
import { formatBookingDateTimeForDisplay } from "@/lib/booking-time";

/** The booked journey as a short list, with what happens next and how to reach us. */
export function BookingConfirmation({
  booking,
  emailSent = true,
  headingLevel: Heading = "h2",
}: {
  booking: Booking;
  /** False in development when no email service is set up. */
  emailSent?: boolean;
  headingLevel?: "h1" | "h2";
}) {
  const rows: [string, string][] = [
    ["Reference", booking.reference],
    ["Pickup time", formatBookingDateTimeForDisplay(booking.dateTime)],
    ["From", booking.pickup],
    ["To", booking.dropoff],
    ["Car", vehicleDescription(booking)],
    ["Passengers", String(booking.passengers)],
    ["Price", paymentDescription(booking)],
    ...(booking.flightNumber ? ([["Flight", booking.flightNumber]] as [string, string][]) : []),
  ];

  return (
    <section
      aria-labelledby="booking-confirmed-heading"
      className="rise-in rounded-lg bg-card p-6 shadow-float sm:p-10"
    >
      <div className="flex items-start gap-3">
        <CircleCheck
          aria-hidden
          strokeWidth={1.25}
          className="mt-0.5 size-9 shrink-0 text-accent"
        />
        <div>
          <Heading
            id="booking-confirmed-heading"
            className="font-heading text-3xl leading-tight sm:text-4xl"
          >
            Booking confirmed
          </Heading>
          <p className="mt-2 text-muted-foreground">
            Thank you, {booking.name.split(" ")[0]}. Your booking reference is{" "}
            <strong className="text-foreground">{booking.reference}</strong>.
            {emailSent && <> We have emailed the details to {booking.email}.</>}
          </p>
        </div>
      </div>

      <dl className="mt-6 grid gap-x-6 border-t sm:grid-cols-[9rem_minmax(0,1fr)]">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="pt-3 text-sm text-muted-foreground sm:border-b sm:pb-3">{label}</dt>
            <dd className="border-b pb-3 font-semibold break-words sm:pt-3">{value}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-6 text-muted-foreground">
        Your driver will be there at the pickup time. To change or cancel, contact us and quote{" "}
        {booking.reference}. {siteConfig.contact.phone.display} is answered 24 hours a day.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <CallButton />
        <WhatsAppButton />
      </div>
    </section>
  );
}
