import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

import type { Coordinates } from "@/lib/maps-provider";

/*
 * The fare is worked out from the route between the coordinates in the quote request, so those
 * coordinates must be the ones the address search returned for that address, not any the browser
 * makes up. /api/places signs each suggestion (label + coordinates + time) and /api/quote only
 * accepts a place whose signature checks out. Nothing is stored: the signature is the proof.
 *
 * The signing key is derived from the maps API key (HMAC of a fixed label), so no extra secret is
 * needed and a signature reveals nothing about the API key itself.
 */

const TOKEN_LIFETIME_S = 24 * 60 * 60;
const CLOCK_SKEW_S = 60;

function signingKey() {
  const secret = process.env.ORS_API_KEY || process.env.GOOGLE_MAPS_API_KEY;
  if (!secret) throw new Error("No maps API key is configured to derive the place signing key");
  return createHmac("sha256", secret).update("airport-cars/place-token/v1").digest();
}

function signature(label: string, coordinates: Coordinates, issuedAt: number) {
  return createHmac("sha256", signingKey())
    .update(JSON.stringify([label, coordinates.longitude, coordinates.latitude, issuedAt]))
    .digest("base64url");
}

/** A token binding this label to these coordinates, valid for a day. */
export function signPlace(label: string, coordinates: Coordinates, now = Date.now()) {
  const issuedAt = Math.floor(now / 1000);
  return `${issuedAt}.${signature(label, coordinates, issuedAt)}`;
}

/** True when the token was issued by signPlace for exactly this label and these coordinates. */
export function verifyPlace(
  token: string,
  label: string,
  coordinates: Coordinates,
  now = Date.now(),
) {
  const match = /^(\d{1,12})\.([\w-]{43})$/.exec(token);
  if (!match) return false;
  const issuedAt = Number(match[1]);
  const nowS = Math.floor(now / 1000);
  if (issuedAt > nowS + CLOCK_SKEW_S || nowS - issuedAt > TOKEN_LIFETIME_S) return false;

  const expected = Buffer.from(signature(label, coordinates, issuedAt));
  const given = Buffer.from(match[2]);
  return expected.length === given.length && timingSafeEqual(expected, given);
}
