import { NextRequest, NextResponse } from "next/server";
import * as z from "zod/mini";

import { routeProvider, type RouteDistance } from "@/lib/maps-provider";
import { signQuote, verifyPlace } from "@/lib/place-token";
import { getFare, RATES, roundRouteMiles, VEHICLE_IDS } from "@/lib/pricing";
import {
  clientIp,
  DailyBudget,
  isCrossSite,
  readLimitedText,
  TtlCache,
  WindowLimiter,
} from "@/lib/request-guard";

export const runtime = "nodejs";

const MAX_BODY_BYTES = 4000;
const FALLBACK = "Call or WhatsApp us for a quote";
const MAX_QUOTE_PASSENGERS = 8;

/*
 * Quota protection (see request-guard for its limits): 20 quotes per visitor per 10 minutes; a
 * route already worked out is answered from a 24-hour cache (passengers do not change it); a new
 * route lookup at most every 3 seconds per visitor; and at most 1500 lookups a day per instance.
 */
const QUOTE_WINDOW_MS = 10 * 60 * 1000;
const perVisitor = new WindowLimiter(20, QUOTE_WINDOW_MS);
const lookupInterval = new WindowLimiter(1, 3000);
const routeCache = new TtlCache<RouteDistance>(24 * 60 * 60 * 1000, 1000);
const dailyBudget = new DailyBudget(1500);

const placeSchema = z.strictObject({
  label: z.string().check(z.trim(), z.minLength(2), z.maxLength(200)),
  ref: z.string().check(z.maxLength(320)),
  // Proves the label and ref came from /api/places together (see place-token).
  token: z.string().check(z.maxLength(100)),
});

const quoteSchema = z.strictObject({
  pickup: placeSchema,
  dropoff: placeSchema,
  passengers: z.coerce
    .number({ error: "Enter the number of passengers" })
    .check(
      z.refine(Number.isInteger, "Enter a whole number"),
      z.gte(1, "Passengers must be 1 or more"),
      z.lte(MAX_QUOTE_PASSENGERS, "Call us for a larger vehicle"),
    ),
});

function errorResponse(message: string, status = 400, headers?: HeadersInit) {
  return NextResponse.json({ error: message, fallback: FALLBACK }, { status, headers });
}

export async function POST(request: NextRequest) {
  if (isCrossSite(request)) return errorResponse("Please use the form on our website.", 403);
  const ip = clientIp(request);
  if (perVisitor.isLimited(ip)) {
    return errorResponse("Too many quote requests. Please wait a few minutes.", 429, {
      "Retry-After": String(QUOTE_WINDOW_MS / 1000),
    });
  }

  let body: unknown;
  try {
    const text = await readLimitedText(request, MAX_BODY_BYTES);
    if (text === null) return errorResponse("Request is too long", 413);
    body = JSON.parse(text);
  } catch {
    return errorResponse("Please send a valid quote request");
  }

  const result = quoteSchema.safeParse(body);
  if (!result.success) {
    const firstError = Object.values(z.flattenError(result.error).fieldErrors).flat()[0];
    return errorResponse(firstError || "Please check your journey details");
  }
  const { pickup, dropoff, passengers } = result.data;
  for (const place of [pickup, dropoff]) {
    if (!verifyPlace(place.token, place.label, place.ref)) {
      return errorResponse("Please choose both addresses from the suggestions again.");
    }
  }
  if (pickup.ref === dropoff.ref) {
    return errorResponse("The pickup and drop-off addresses are the same.");
  }

  try {
    const key = `${pickup.ref}|${dropoff.ref}`;
    let route = routeCache.get(key);
    if (!route) {
      if (lookupInterval.isLimited(ip)) {
        return errorResponse("Please wait a few seconds and try again.", 429, {
          "Retry-After": "3",
        });
      }
      const provider = dailyBudget.take() ? routeProvider(pickup.ref, dropoff.ref) : null;
      if (!provider) {
        console.error("Directions daily budget spent on this instance");
        return errorResponse("Online quotes are busy right now.", 503);
      }
      route = await provider.getDrivingDistance(pickup.ref, dropoff.ref);
      routeCache.set(key, route);
    }

    const miles = roundRouteMiles(route.distanceMeters / 1609.344);
    const fares = VEHICLE_IDS.map((vehicle) => ({
      vehicle,
      name: RATES[vehicle].name,
      passengers: RATES[vehicle].passengers,
      bags: RATES[vehicle].bags,
      price: getFare(vehicle, miles),
    }));

    return NextResponse.json({
      pickup: pickup.label,
      dropoff: dropoff.label,
      passengers,
      miles,
      durationSeconds: route.durationSeconds,
      fares,
      quoteToken: signQuote({
        pickup: pickup.label,
        dropoff: dropoff.label,
        miles,
        durationSeconds: route.durationSeconds,
      }),
    });
  } catch (error) {
    console.error("Quote route failed", error);
    return errorResponse("We could not find a driving route or calculate the fare right now.", 502);
  }
}
