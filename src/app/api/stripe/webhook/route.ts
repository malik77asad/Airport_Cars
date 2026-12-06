import { NextRequest, NextResponse } from "next/server";

import { notifyBooking } from "@/lib/notify";
import { toPence } from "@/lib/pricing";
import { readLimitedText, TtlCache } from "@/lib/request-guard";
import { bookingFromMetadata, verifyWebhook } from "@/lib/stripe";

export const runtime = "nodejs";

const MAX_BODY_BYTES = 64_000;
const PAID_EVENTS = new Set([
  "checkout.session.completed",
  "checkout.session.async_payment_succeeded",
]);

/*
 * Stripe can deliver the same event more than once; a session already announced in the last two
 * days is acknowledged without a second message to the owner. This lives in one instance's memory,
 * so a repeat that reaches another instance can still send a duplicate, never a missed booking.
 */
const announced = new TtlCache<true>(48 * 60 * 60 * 1000, 2000);

/*
 * Stripe calls this when a card payment finishes. Only then is the owner told about a card
 * booking. A non-2xx answer makes Stripe try again later, so a failed notification is retried.
 */
export async function POST(request: NextRequest) {
  const body = await readLimitedText(request, MAX_BODY_BYTES);
  if (body === null) return NextResponse.json({ error: "Too large" }, { status: 413 });

  const event = verifyWebhook(body, request.headers.get("stripe-signature"));
  if (!event) return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  if (!PAID_EVENTS.has(event.type)) return NextResponse.json({ received: true });

  const session = event.data.object;
  if (session.payment_status !== "paid") return NextResponse.json({ received: true });

  if (announced.get(session.id)) return NextResponse.json({ received: true });

  const booking = bookingFromMetadata(session.metadata, true);
  if (!booking) {
    console.error("Paid checkout session without booking details", { id: session.id });
    return NextResponse.json({ received: true });
  }
  // The amount Stripe took must be the price the booking was made at.
  if (session.currency !== "gbp" || session.amount_total !== toPence(booking.price)) {
    console.error("Paid amount does not match the booking", {
      id: session.id,
      reference: booking.reference,
    });
    return NextResponse.json({ received: true });
  }

  try {
    await notifyBooking(booking);
    announced.set(session.id, true);
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Paid booking notification failed", { reference: booking.reference, error });
    return NextResponse.json({ error: "Notification failed" }, { status: 500 });
  }
}
