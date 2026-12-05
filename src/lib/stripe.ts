import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

import { siteConfig } from "@/config/site";
import { PAYMENT_METHODS, type Booking } from "@/lib/booking";
import { RATES, toPence, isVehicleId } from "@/lib/pricing";

/*
 * Card payments through Stripe Checkout, called with plain fetch (no SDK). The customer is sent
 * to Stripe's own payment page, so card details never touch this site. The booking travels in the
 * Checkout Session's metadata; when Stripe reports the payment (webhook), the owner is told.
 *
 * STRIPE_SECRET_KEY: sk_test_... while testing, sk_live_... when live.
 * STRIPE_WEBHOOK_SECRET: whsec_... from the webhook endpoint for /api/stripe/webhook, listening to
 * checkout.session.completed and checkout.session.async_payment_succeeded.
 */

const STRIPE_API = "https://api.stripe.com/v1";
const WEBHOOK_TOLERANCE_S = 5 * 60;
const CHECKOUT_LIFETIME_S = 30 * 60;

export function cardPaymentsEnabled() {
  return Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET);
}

async function stripeRequest<T>(
  path: string,
  init: { method: "GET" | "POST"; form?: URLSearchParams },
) {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY is not configured");
  const response = await fetch(`${STRIPE_API}${path}`, {
    method: init.method,
    headers: {
      Authorization: `Bearer ${key}`,
      ...(init.form ? { "Content-Type": "application/x-www-form-urlencoded" } : {}),
    },
    body: init.form?.toString(),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  const data = (await response.json()) as T & { error?: { message?: string; type?: string } };
  if (!response.ok) {
    console.error("Stripe request failed", {
      path,
      status: response.status,
      type: data.error?.type,
    });
    throw new Error(`Stripe request failed (${response.status})`);
  }
  return data;
}

// Every booking field fits Stripe's metadata limits (50 keys, 500 characters a value).
const METADATA_KEYS = [
  "reference",
  "pickup",
  "dropoff",
  "miles",
  "dateTime",
  "vehicle",
  "model",
  "passengers",
  "price",
  "name",
  "phone",
  "email",
  "flightNumber",
  "notes",
  "payment",
] as const;

function bookingMetadata(booking: Booking) {
  const form = new URLSearchParams();
  for (const key of METADATA_KEYS) {
    const value = booking[key];
    if (value !== undefined && value !== "") form.set(`metadata[${key}]`, String(value));
  }
  return form;
}

/** Reads a booking back from a Checkout Session's metadata, or null when it is not one of ours. */
export function bookingFromMetadata(
  metadata: Record<string, string> | undefined,
  paid: boolean,
): Booking | null {
  if (!metadata) return null;
  const { vehicle, payment } = metadata;
  const miles = Number(metadata.miles);
  const passengers = Number(metadata.passengers);
  const price = Number(metadata.price);
  if (
    !metadata.reference ||
    !isVehicleId(vehicle) ||
    !(PAYMENT_METHODS as readonly string[]).includes(payment) ||
    ![miles, passengers, price].every(Number.isFinite)
  ) {
    return null;
  }
  return {
    reference: metadata.reference,
    pickup: metadata.pickup ?? "",
    dropoff: metadata.dropoff ?? "",
    miles,
    dateTime: metadata.dateTime ?? "",
    vehicle,
    model: metadata.model || undefined,
    passengers,
    price,
    name: metadata.name ?? "",
    phone: metadata.phone ?? "",
    email: metadata.email ?? "",
    flightNumber: metadata.flightNumber || undefined,
    notes: metadata.notes || undefined,
    payment: payment as Booking["payment"],
    paid,
  };
}

/** Opens a Stripe Checkout page for the booking and returns its address. */
export async function createCheckoutSession(booking: Booking) {
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  const form = bookingMetadata(booking);
  form.set("mode", "payment");
  form.set("line_items[0][quantity]", "1");
  form.set("line_items[0][price_data][currency]", "gbp");
  form.set("line_items[0][price_data][unit_amount]", String(toPence(booking.price)));
  form.set(
    "line_items[0][price_data][product_data][name]",
    `${RATES[booking.vehicle].name} taxi, ${booking.miles} miles`,
  );
  form.set(
    "line_items[0][price_data][product_data][description]",
    `${booking.pickup} to ${booking.dropoff}`.slice(0, 500),
  );
  form.set("customer_email", booking.email);
  form.set("client_reference_id", booking.reference);
  form.set("payment_intent_data[description]", `${siteConfig.name} booking ${booking.reference}`);
  form.set("expires_at", String(Math.floor(Date.now() / 1000) + CHECKOUT_LIFETIME_S));
  form.set("success_url", `${site}/booking/confirmed?session_id={CHECKOUT_SESSION_ID}`);
  form.set("cancel_url", `${site}/?payment=cancelled#booking`);

  const session = await stripeRequest<{ url?: string }>("/checkout/sessions", {
    method: "POST",
    form,
  });
  if (!session.url) throw new Error("Stripe returned no checkout address");
  return session.url;
}

export type CheckoutSession = {
  id: string;
  payment_status?: "paid" | "unpaid" | "no_payment_required";
  /** In pence. */
  amount_total?: number | null;
  currency?: string | null;
  metadata?: Record<string, string>;
};

export async function retrieveCheckoutSession(id: string) {
  if (!/^cs_(?:test|live)_[\w]{10,200}$/.test(id)) return null;
  return stripeRequest<CheckoutSession>(`/checkout/sessions/${id}`, { method: "GET" });
}

/**
 * Checks a webhook's Stripe-Signature header (HMAC-SHA256 of "timestamp.body" with the endpoint
 * secret) and returns the event, or null when the signature or timestamp is wrong.
 */
export function verifyWebhook(body: string, header: string | null, now = Date.now()) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !header) return null;
  const parts = header.split(",").map((part) => part.split("=", 2) as [string, string]);
  const timestamp = Number(parts.find(([key]) => key === "t")?.[1]);
  const signatures = parts.filter(([key]) => key === "v1").map(([, value]) => value);
  if (!Number.isFinite(timestamp) || signatures.length === 0) return null;
  if (Math.abs(now / 1000 - timestamp) > WEBHOOK_TOLERANCE_S) return null;

  const expected = Buffer.from(
    createHmac("sha256", secret).update(`${timestamp}.${body}`).digest("hex"),
  );
  const valid = signatures.some((signature) => {
    const given = Buffer.from(signature);
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
  if (!valid) return null;
  return JSON.parse(body) as { type: string; data: { object: CheckoutSession } };
}
