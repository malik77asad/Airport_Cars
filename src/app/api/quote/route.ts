import { NextRequest, NextResponse } from "next/server";
import * as z from "zod/mini";

import { bookingDateTimeSchema } from "@/lib/booking-search";
import { getFare, RATES, roundRouteMiles, VEHICLE_IDS, type VehicleId } from "@/lib/pricing";
import {
  AIRPORT_COORDINATES,
  getMapsProvider,
  type Coordinates,
  type RouteDistance,
} from "@/lib/maps-provider";
import { verifyPlace } from "@/lib/place-token";
import {
  clientIp,
  DailyBudget,
  readLimitedText,
  TtlCache,
  WindowLimiter,
} from "@/lib/request-guard";

export const runtime = "nodejs";

const AIRPORT_ADDRESS = "Manchester Airport, Manchester M90 1QX, UK";
const MAX_BODY_BYTES = 3000;
const FALLBACK = "Call or WhatsApp us for a quote";

/*
 * Quota protection (see request-guard for its limits). The free plan allows 2000 directions a
 * day. Here: 20 quotes per visitor per 10 minutes; a route already worked out is answered from a
 * 24-hour cache (passengers, terminal and date do not change it); a new route lookup at most every
 * 3 seconds per visitor; and at most 1500 lookups a day per server instance.
 */
const QUOTE_WINDOW_MS = 10 * 60 * 1000;
const perVisitor = new WindowLimiter(20, QUOTE_WINDOW_MS);
const lookupInterval = new WindowLimiter(1, 3000);
const routeCache = new TtlCache<RouteDistance>(24 * 60 * 60 * 1000, 1000);
const dailyBudget = new DailyBudget(1500);

const quoteSchema = z.strictObject({
  direction: z.enum(["to-airport", "from-airport"], { error: "Choose a journey direction" }),
  address: z
    .string()
    .check(
      z.trim(),
      z.minLength(3, "Enter a valid address"),
      z.maxLength(200, "Keep the address under 200 characters"),
    ),
  coordinates: z.strictObject({
    longitude: z.number().check(z.gte(-8), z.lte(2)),
    latitude: z.number().check(z.gte(49), z.lte(61)),
  }),
  // Proves the address and coordinates came from /api/places together (see place-token).
  placeToken: z.string().check(z.maxLength(100)),
  terminal: z.enum(["Terminal 2", "Terminal 3", "unsure"], {
    error: "Choose a terminal",
  }),
  dateTime: bookingDateTimeSchema,
  passengers: z.coerce
    .number({ error: "Enter the number of passengers" })
    .check(
      z.refine(Number.isInteger, "Enter a whole number"),
      z.gte(1, "Passengers must be 1 or more"),
      z.lte(8, "Use the large vehicle option"),
    ),
});

function errorResponse(message: string, status = 400, headers?: HeadersInit) {
  return NextResponse.json({ error: message, fallback: FALLBACK }, { status, headers });
}

function routeKey(origin: Coordinates, destination: Coordinates) {
  return [origin.longitude, origin.latitude, destination.longitude, destination.latitude]
    .map((value) => value.toFixed(5))
    .join(",");
}

export async function POST(request: NextRequest) {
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
  const quote = result.data;
  if (!verifyPlace(quote.placeToken, quote.address, quote.coordinates)) {
    return errorResponse("Please choose your address from the suggestions again.");
  }

  const toAirport = quote.direction === "to-airport";
  const origin = toAirport ? quote.address : AIRPORT_ADDRESS;
  const destination = toAirport ? AIRPORT_ADDRESS : quote.address;
  const originCoordinates = toAirport ? quote.coordinates : AIRPORT_COORDINATES;
  const destinationCoordinates = toAirport ? AIRPORT_COORDINATES : quote.coordinates;

  try {
    const key = routeKey(originCoordinates, destinationCoordinates);
    let route = routeCache.get(key);
    if (!route) {
      if (lookupInterval.isLimited(ip)) {
        return errorResponse("Please wait a few seconds and try again.", 429, {
          "Retry-After": "3",
        });
      }
      if (!dailyBudget.take()) {
        console.error("Directions daily budget spent on this instance");
        return errorResponse("Online quotes are busy right now.", 503);
      }
      route = await getMapsProvider().getDrivingDistance(
        originCoordinates,
        destinationCoordinates,
      );
      routeCache.set(key, route);
    }

    const miles = roundRouteMiles(route.distanceMeters / 1609.344);
    const fares = VEHICLE_IDS.map((vehicle: VehicleId) => ({
      vehicle,
      name: RATES[vehicle].name,
      passengers: RATES[vehicle].passengers,
      bags: RATES[vehicle].bags,
      price: getFare(vehicle, miles),
    }));

    return NextResponse.json({
      direction: quote.direction,
      address: quote.address,
      terminal: quote.terminal,
      ...(quote.dateTime ? { dateTime: quote.dateTime } : {}),
      passengers: quote.passengers,
      origin,
      destination,
      miles,
      durationSeconds: route.durationSeconds,
      fares,
    });
  } catch (error) {
    console.error("Quote route failed", error);
    return errorResponse(
      "We could not find a driving route or calculate the fare right now.",
      502,
    );
  }
}
