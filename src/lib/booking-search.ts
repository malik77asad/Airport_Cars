// zod/mini is the tree-shakable build of Zod; it keeps this schema light in the browser bundle.
import * as z from "zod/mini";

import { siteConfig } from "@/config/site";

const BOOKING_TIME_ZONE = "Europe/London";
export const MIN_LEAD_TIME_HOURS = 2;

type Direction = "to-airport" | "from-airport";

// The airport's terminals, plus "unsure" for passengers who do not know theirs yet.
export const UNSURE_TERMINAL = "unsure";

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
function parseBookingDateTime(value: string) {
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

const bookingDateTimeValueSchema = z.string().check(
  z.superRefine((value, ctx) => {
    if (value === "") return;
    const match = DATE_TIME_LOCAL.exec(value);
    if (!match) {
      ctx.addIssue({ code: "custom", message: "Enter a valid date and time" });
      return;
    }
    if (!["00", "15", "30", "45"].includes(match[5])) {
      ctx.addIssue({ code: "custom", message: "Choose minutes in 15-minute increments" });
      return;
    }
    const pickup = parseBookingDateTime(value);
    if (!pickup) {
      ctx.addIssue({ code: "custom", message: "Enter a valid date and time" });
      return;
    }
    if (pickup.getTime() < Date.now()) {
      ctx.addIssue({ code: "custom", message: "Pickup date and time cannot be in the past" });
    }
  }),
);

export const bookingDateTimeSchema = z.optional(bookingDateTimeValueSchema);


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
