import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

/*
 * Prices are worked out on the server, and the browser only ever carries signed proof of what the
 * server said: /api/places signs each suggestion (label + place ref), /api/quote only routes
 * between places it can verify, and signs the quote it returns (route + miles), which
 * /api/bookings checks before it prices the booking again. Nothing is stored: the signature is the
 * proof, and a changed price, address or distance fails it.
 *
 * The key is BOOKING_SIGNING_SECRET when set, otherwise it is derived from the maps API key
 * (an HMAC of a fixed label), so a signature reveals nothing about the API key itself.
 */

const PLACE_TOKEN_LIFETIME_S = 24 * 60 * 60;
const QUOTE_TOKEN_LIFETIME_S = 2 * 60 * 60;
const CLOCK_SKEW_S = 60;

function signingKey() {
  const secret =
    process.env.BOOKING_SIGNING_SECRET ||
    process.env.GOOGLE_MAPS_API_KEY ||
    process.env.ORS_API_KEY;
  if (!secret) throw new Error("No signing secret or maps API key is configured");
  return createHmac("sha256", secret).update("airport-cars/signing/v2").digest();
}

function mac(purpose: string, body: string) {
  return createHmac("sha256", signingKey()).update(`${purpose}\n${body}`).digest("base64url");
}

function macMatches(expected: string, given: string) {
  const a = Buffer.from(expected);
  const b = Buffer.from(given);
  return a.length === b.length && timingSafeEqual(a, b);
}

function fresh(issuedAt: number, lifetimeS: number, now: number) {
  const nowS = Math.floor(now / 1000);
  return issuedAt <= nowS + CLOCK_SKEW_S && nowS - issuedAt <= lifetimeS;
}

/** A token binding this label to this place ref, valid for a day. */
export function signPlace(label: string, ref: string, now = Date.now()) {
  const issuedAt = Math.floor(now / 1000);
  return `${issuedAt}.${mac("place", JSON.stringify([label, ref, issuedAt]))}`;
}

/** True when the token was issued by signPlace for exactly this label and ref. */
export function verifyPlace(token: string, label: string, ref: string, now = Date.now()) {
  const match = /^(\d{1,12})\.([\w-]{43})$/.exec(token);
  if (!match) return false;
  const issuedAt = Number(match[1]);
  if (!fresh(issuedAt, PLACE_TOKEN_LIFETIME_S, now)) return false;
  return macMatches(mac("place", JSON.stringify([label, ref, issuedAt])), match[2]);
}

export type SignedQuote = {
  pickup: string;
  dropoff: string;
  miles: number;
  durationSeconds?: number;
};

/** The quote as an opaque token: its fields, when it was made, and a signature over both. */
export function signQuote(quote: SignedQuote, now = Date.now()) {
  const body = Buffer.from(JSON.stringify({ ...quote, issuedAt: Math.floor(now / 1000) })).toString(
    "base64url",
  );
  return `${body}.${mac("quote", body)}`;
}

/** The quote inside a token from signQuote, or null when it is forged, changed or too old. */
export function verifyQuote(token: string, now = Date.now()): SignedQuote | null {
  const match = /^([\w-]{10,3000})\.([\w-]{43})$/.exec(token);
  if (!match || !macMatches(mac("quote", match[1]), match[2])) return null;
  try {
    const data = JSON.parse(Buffer.from(match[1], "base64url").toString("utf8")) as SignedQuote & {
      issuedAt: number;
    };
    if (!fresh(data.issuedAt, QUOTE_TOKEN_LIFETIME_S, now)) return null;
    return {
      pickup: data.pickup,
      dropoff: data.dropoff,
      miles: data.miles,
      ...(data.durationSeconds !== undefined ? { durationSeconds: data.durationSeconds } : {}),
    };
  } catch {
    return null;
  }
}
