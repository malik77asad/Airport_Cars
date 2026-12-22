import type { Metadata } from "next";
import Link from "next/link";

import { BookingConfirmation } from "@/components/booking-confirmation";
import { CtaPair } from "@/components/cta-buttons";
import { Button } from "@/components/ui/button";
import { bookingFromMetadata, retrieveCheckoutSession } from "@/lib/stripe";

export const metadata: Metadata = {
  title: "Booking confirmed",
  robots: { index: false, follow: false },
};

// Read from Stripe on every visit; nothing on this page is cached or stored.
export const dynamic = "force-dynamic";

async function loadPaidBooking(sessionId: string | undefined) {
  if (!sessionId) return null;
  try {
    const session = await retrieveCheckoutSession(sessionId);
    if (!session || session.payment_status !== "paid") return null;
    return bookingFromMetadata(session.metadata, true);
  } catch (error) {
    console.error("Could not load the checkout session", { error });
    return null;
  }
}

export default async function BookingConfirmedPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id: sessionId } = await searchParams;
  const booking = await loadPaidBooking(sessionId);

  return (
    <main id="main" className="flex-1 bg-subtle">
      <div
        aria-hidden
        className="h-[calc(var(--header-height)+7rem)] bg-night lg:h-[calc(var(--header-height)+10rem)]"
      />
      <div className="container-page -mt-24 max-w-3xl pb-section lg:-mt-32">
        {booking ? (
          <BookingConfirmation booking={booking} headingLevel="h1" />
        ) : (
          <section className="rounded-lg bg-card p-6 shadow-float sm:p-10">
            <h1 className="text-[2rem] leading-tight sm:text-4xl">
              We could not find a completed payment
            </h1>
            <p className="mt-3 text-muted-foreground">
              If you were charged, your booking is safe and we will be in touch. Otherwise you can
              book again, or call or WhatsApp us and we will sort it out.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button asChild>
                <Link href="/#booking">Back to booking</Link>
              </Button>
              <CtaPair />
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
