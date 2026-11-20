// zod/mini is the tree-shakable build of Zod; it keeps this schema light in the browser bundle.
import * as z from "zod/mini";

import { siteConfig } from "@/config/site";

const BOOKING_TIME_ZONE = "Europe/London";
export const MIN_LEAD_TIME_HOURS = 2;
export const MAX_PASSENGERS = 16;

const directions = ["to-airport", "from-airport"] as const;
export type Direction = (typeof directions)[number];

// The airport's terminals, plus "unsure" for passengers who do not know theirs yet.
export const UNSURE_TERMINAL = "unsure";
const terminals = [...siteConfig.airport.terminals, UNSURE_TERMINAL] as const;

export function formatQuoteRoute(direction: Direction, address: string, terminal: string) {
  const terminalLabel = terminal === UNSURE_TERMINAL ? "Terminal not sure" : terminal;
  const airport = `${siteConfig.airport.name} (${terminalLabel})`;
  return direction === "to-airport" ? `${address} → ${airport}` : `${airport} → ${address}`;
}

const DATE_TIME_LOCAL = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/;
const MINUTE_MS = 60_000;

const ukWallClock = new Intl.DateTimeFormat("en-GB", {
  timeZone: BOOKING_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function ukWallClockParts(date: Date) {
  const parts = Object.fromEntries(
    ukWallClock.formatToParts(date).map(({ type, value }) => [type, value]),
  );
  return {
    year: parts.year,
    month: parts.month,
    day: parts.day,
    hour: parts.hour,
    minute: parts.minute,
  };
}

function ukOffsetMs(utcMs: number) {
  const { year, month, day, hour, minute } = ukWallClockParts(new Date(utcMs));
  const wallMs = Date.UTC(+year, +month - 1, +day, +hour, +minute);
  return wallMs - Math.floor(utcMs / MINUTE_MS) * MINUTE_MS;
}

/** Formats an instant as a `datetime-local` value in UK time, e.g. "2026-10-17T14:30". */
export function formatBookingDateTime(date: Date) {
  const { year, month, day, hour, minute } = ukWallClockParts(date);
  return `${year}-${month}-${day}T${hour}:${minute}`;
}

/** Reads a `datetime-local` value as UK time. Returns null when it is not a real date. */
export function parseBookingDateTime(value: string) {
  const match = DATE_TIME_LOCAL.exec(value);
  if (!match) return null;

  const [year, month, day, hour, minute] = match.slice(1).map(Number);
  const wallMs = Date.UTC(year, month - 1, day, hour, minute);
  if (formatUtc(wallMs) !== value) return null;

  const firstGuess = wallMs - ukOffsetMs(wallMs);
  return new Date(wallMs - ukOffsetMs(firstGuess));
}

function formatUtc(ms: number) {
  return new Date(ms).toISOString().slice(0, 16);
}

/** The earliest bookable pickup: now plus the minimum lead time, rounded up to the next minute. */
export function getEarliestPickup(now = new Date()) {
  const earliest = now.getTime() + MIN_LEAD_TIME_HOURS * 60 * MINUTE_MS;
  return new Date(Math.ceil(earliest / MINUTE_MS) * MINUTE_MS);
}

export const bookingSearchSchema = z.object({
  direction: z.enum(directions, { error: "Choose a journey direction" }),
  location: z
    .string()
    .check(
      z.trim(),
      z.minLength(1, "Enter an address or postcode"),
      z.minLength(3, "Enter at least 3 characters"),
      z.maxLength(200, "Keep this under 200 characters"),
    ),
  terminal: z.enum(terminals, { error: "Choose a terminal" }),
  dateTime: z.string().check(
    z.superRefine((value, ctx) => {
      if (value === "") {
        ctx.addIssue({ code: "custom", message: "Choose a pickup date and time" });
        return;
      }
      const pickup = parseBookingDateTime(value);
      if (!pickup) {
        ctx.addIssue({ code: "custom", message: "Enter a valid date and time" });
        return;
      }
      if (pickup < getEarliestPickup()) {
        ctx.addIssue({
          code: "custom",
          message: `Pickups must be at least ${MIN_LEAD_TIME_HOURS} hours from now (UK time)`,
        });
      }
    }),
  ),
  passengers: z.coerce
    .number({ error: "Choose the number of passengers" })
    .check(
      z.refine(Number.isInteger, "Choose the number of passengers"),
      z.gte(1, `Choose between 1 and ${MAX_PASSENGERS} passengers`),
      z.lte(MAX_PASSENGERS, `Choose between 1 and ${MAX_PASSENGERS} passengers`),
    ),
});

export type BookingSearch = z.infer<typeof bookingSearchSchema>;

const readableDateTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC",
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/**
 * "2026-10-25T06:30" -> "Sun 25 Oct 2026, 06:30". The value is already UK wall-clock time,
 * so it is formatted as UTC to print those exact digits without any time zone shift.
 */
function formatReadableDateTime(value: string) {
  const [year, month, day, hour, minute] = (DATE_TIME_LOCAL.exec(value) ?? []).slice(1).map(Number);
  const parts = Object.fromEntries(
    readableDateTime
      .formatToParts(new Date(Date.UTC(year, month - 1, day, hour, minute)))
      .map(({ type, value: part }) => [type, part]),
  );
  return `${parts.weekday} ${parts.day} ${parts.month} ${parts.year}, ${parts.hour}:${parts.minute}`;
}

const DEFAULT_WHATSAPP_MESSAGE = `Hello ${siteConfig.name}, I would like a quote.`;

/** A wa.me link that opens WhatsApp with the given message ready to send. */
export function buildGeneralWhatsAppUrl(text = DEFAULT_WHATSAPP_MESSAGE) {
  return `https://wa.me/${siteConfig.contact.whatsapp}?text=${encodeURIComponent(text)}`;
}

/** A WhatsApp quote request for one vehicle type. */
export function buildVehicleWhatsAppUrl(vehicle: string) {
  return buildGeneralWhatsAppUrl(
    `Hello ${siteConfig.name}, I am interested in the ${vehicle}. Please send me a quote.`,
  );
}

/** A WhatsApp quote request that names the pickup area. */
export function buildAreaWhatsAppUrl(area: string) {
  return buildGeneralWhatsAppUrl(
    `Hello ${siteConfig.name}, I would like a quote for a taxi between ${area} and ${siteConfig.airport.name}.`,
  );
}

/**
 * A wa.me link with the validated journey written out as a quote request.
 * The details only ever travel inside this link; nothing is stored or sent elsewhere.
 */
export function buildWhatsAppUrl(values: BookingSearch, vehicle?: string) {
  const toAirport = values.direction === "to-airport";
  const journey = `Journey: ${toAirport ? "To" : "From"} ${siteConfig.airport.name}`;
  const lines = [
    DEFAULT_WHATSAPP_MESSAGE,
    ...(values.terminal === UNSURE_TERMINAL
      ? [journey, "Terminal: not sure yet"]
      : [`${journey} (${values.terminal})`]),
    `${toAirport ? "Pickup address" : "Drop-off address"}: ${values.location}`,
    `Date and time: ${formatReadableDateTime(values.dateTime)}`,
    `Passengers: ${values.passengers}`,
    ...(vehicle ? [`Vehicle: ${vehicle}`] : []),
  ];
  return buildGeneralWhatsAppUrl(lines.join("\n"));
}
