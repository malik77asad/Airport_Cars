import { randomBytes } from "node:crypto";

import { NextRequest, NextResponse } from "next/server";
import * as z from "zod/mini";

import {
  bookingRequestSchema,
  createBookingReference,
  isModelInClass,
  type Booking,
} from "@/lib/booking";
import { canTakeBookings, customerEmailEnabled, notifyBooking } from "@/lib/notify";
import { verifyQuote } from "@/lib/place-token";
import { getFare, RATES } from "@/lib/pricing";
import { clientIp, isCrossSite, readLimitedText, WindowLimiter } from "@/lib/request-guard";
import { cardPaymentsEnabled, createCheckoutSession } from "@/lib/stripe";

export const runtime = "nodejs";

const MAX_BODY_BYTES = 8000;
const FALLBACK = "Please call or WhatsApp us to book";
const BOOKING_WINDOW_MS = 10 * 60 * 1000;
const perVisitor = new WindowLimiter(6, BOOKING_WINDOW_MS);

function errorResponse(message: string, status = 400, extra?: Record<string, unknown>) {
  return NextResponse.json({ error: message, fallback: FALLBACK, ...extra }, { status });
}

export async function POST(request: NextRequest) {
  if (isCrossSite(request)) return errorResponse("Please book on our website.", 403);
  if (perVisitor.isLimited(clientIp(request))) {
    return errorResponse("Too many booking attempts. Please wait a few minutes.", 429);
  }
  if (!canTakeBookings()) {
    console.error("Booking refused: no owner notification channel is configured");
    return errorResponse("Online booking is not available right now.", 503);
  }

  let body: unknown;
  try {
    const text = await readLimitedText(request, MAX_BODY_BYTES);
    if (text === null) return errorResponse("Request is too long", 413);
    body = JSON.parse(text);
  } catch {
    return errorResponse("Please send a valid booking");
  }

  const result = bookingRequestSchema.safeParse(body);
  if (!result.success) {
    const { fieldErrors } = z.flattenError(result.error);
    const first = Object.values(fieldErrors).flat()[0];
    return errorResponse(first || "Please check your booking details", 400, { fieldErrors });
  }
  const input = result.data;

  const quote = verifyQuote(input.quoteToken);
  if (!quote) {
    return errorResponse("This price has expired. Please get your price again.", 409, {
      expired: true,
    });
  }
  const rate = RATES[input.vehicle];
  if (input.passengers > rate.passengers) {
    return errorResponse(`The ${rate.name} seats ${rate.passengers}. Please choose a larger car.`);
  }
  if (!isModelInClass(input.vehicle, input.model)) {
    return errorResponse("Please choose a car from the list.");
  }
  if (input.payment === "card" && !cardPaymentsEnabled()) {
    return errorResponse("Card payment is not available right now. Please choose cash.");
  }

  const booking: Booking = {
    reference: createBookingReference((size) => randomBytes(size)),
    pickup: quote.pickup,
    dropoff: quote.dropoff,
    miles: quote.miles,
    dateTime: input.dateTime,
    vehicle: input.vehicle,
    model: input.model || undefined,
    passengers: input.passengers,
    // Priced again here from the signed distance: the browser never sets the price.
    price: getFare(input.vehicle, quote.miles),
    name: input.name,
    phone: input.phone,
    email: input.email,
    flightNumber: input.flightNumber ? input.flightNumber.toUpperCase() : undefined,
    notes: input.notes || undefined,
    payment: input.payment,
    paid: false,
  };

  try {
    if (booking.payment === "card") {
      const checkoutUrl = await createCheckoutSession(booking);
      return NextResponse.json({ status: "payment_required", checkoutUrl });
    }
    await notifyBooking(booking);
    return NextResponse.json({
      status: "confirmed",
      booking,
      emailSent: customerEmailEnabled(),
    });
  } catch (error) {
    console.error("Booking failed", { reference: booking.reference, error });
    return errorResponse("We could not complete your booking online.", 502);
  }
}
