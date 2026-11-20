import { NextRequest, NextResponse } from "next/server";
import * as z from "zod/mini";

import { parseBookingDateTime } from "@/lib/booking-search";
import { getFare, RATES, roundRouteMiles, VEHICLE_IDS, type VehicleId } from "@/lib/pricing";
import { AIRPORT_COORDINATES, getMapsProvider } from "@/lib/maps-provider";

export const runtime = "nodejs";

const AIRPORT_ADDRESS = "Manchester Airport, Manchester M90 1QX, UK";
const WINDOW_MS = 10 * 60 * 1000;
const REQUEST_LIMIT = 20;

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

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
  terminal: z.enum(["Terminal 2", "Terminal 3", "unsure"], {
    error: "Choose a terminal",
  }),
  dateTime: z
    .string()
    .check(
      z.minLength(1, "Choose a pickup date and time"),
      z.maxLength(16, "Enter a valid pickup date and time"),
    ),
  passengers: z.coerce
    .number({ error: "Enter the number of passengers" })
    .check(
      z.refine(Number.isInteger, "Enter a whole number"),
      z.gte(1, "Passengers must be 1 or more"),
      z.lte(8, "Use the large vehicle option"),
    ),
});

function clientIp(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
}

function isRateLimited(ip: string) {
  const now = Date.now();
  const bucket = rateBuckets.get(ip);
  if (!bucket || bucket.resetAt <= now) {
    rateBuckets.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  if (bucket.count >= REQUEST_LIMIT) return true;
  bucket.count += 1;
  return false;
}

function errorResponse(message: string, status = 400) {
  return NextResponse.json(
    { error: message, fallback: "Call or WhatsApp us for a quote" },
    { status },
  );
}

export async function POST(request: NextRequest) {
  const ip = clientIp(request);
  if (isRateLimited(ip)) {
    return NextResponse.json(
      {
        error: "Too many quote requests. Please wait a few minutes.",
        fallback: "Call or WhatsApp us for a quote",
      },
      { status: 429, headers: { "Retry-After": String(WINDOW_MS / 1000) } },
    );
  }

  let body: unknown;
  try {
    const text = await request.text();
    if (text.length > 3000) return errorResponse("Request is too long");
    body = JSON.parse(text);
  } catch {
    return errorResponse("Please send a valid quote request");
  }

  const result = quoteSchema.safeParse(body);
  if (!result.success) {
    const firstError = Object.values(z.flattenError(result.error).fieldErrors).flat()[0];
    return errorResponse(firstError || "Please check your journey details");
  }

  const pickup = parseBookingDateTime(result.data.dateTime);
  if (!pickup) return errorResponse("Enter a valid pickup date and time");
  if (pickup.getTime() < Date.now()) {
    return errorResponse("Pickup date and time cannot be in the past");
  }

  const origin = result.data.direction === "to-airport" ? result.data.address : AIRPORT_ADDRESS;
  const destination =
    result.data.direction === "to-airport" ? AIRPORT_ADDRESS : result.data.address;
  const originCoordinates =
    result.data.direction === "to-airport" ? result.data.coordinates : AIRPORT_COORDINATES;
  const destinationCoordinates =
    result.data.direction === "to-airport" ? AIRPORT_COORDINATES : result.data.coordinates;

  try {
    const route = await getMapsProvider().getDrivingDistance(
      originCoordinates,
      destinationCoordinates,
    );
    const milesExact = route.distanceMeters / 1609.344;
    const miles = roundRouteMiles(milesExact);
    const fares = VEHICLE_IDS.map((vehicle: VehicleId) => ({
      vehicle,
      name: RATES[vehicle].name,
      passengers: RATES[vehicle].passengers,
      bags: RATES[vehicle].bags,
      image: RATES[vehicle].image,
      price: getFare(vehicle, miles),
    }));

    return NextResponse.json({
      direction: result.data.direction,
      address: result.data.address,
      terminal: result.data.terminal,
      dateTime: result.data.dateTime,
      passengers: result.data.passengers,
      origin,
      destination,
      miles,
      durationSeconds: route.durationSeconds,
      fares,
    });
  } catch (error) {
    console.error("Quote route failed", error);
    return NextResponse.json(
      {
        error: "We could not find a driving route or calculate the fare right now.",
        fallback: "Call or WhatsApp us for a quote",
      },
      { status: 502 },
    );
  }
}
