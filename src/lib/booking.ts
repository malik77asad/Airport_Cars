// zod/mini keeps the schema light: the booking form checks the same rules in the browser.
import * as z from "zod/mini";

import { pickupDateTimeSchema } from "@/lib/booking-search";
import { formatBookingDateTimeForDisplay } from "@/lib/booking-time";
import { formatPrice, RATES, VEHICLE_IDS, type VehicleId } from "@/lib/pricing";

export const PAYMENT_METHODS = ["cash", "card"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const paymentLabels: Record<PaymentMethod, string> = {
  cash: "Cash to the driver",
  card: "Card, paid online",
};

const PHONE_CHARACTERS = /^\+?[\d\s()-]{10,20}$/;
// Local part, then a domain of dot-separated labels ending in a letters-only top-level domain.
const EMAIL = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)*\.[a-z]{2,}$/i;
// Airline code (two or three characters, at least one a letter), then the flight's number.
const FLIGHT_NUMBER = /^(?=[A-Z\d]{0,2}[A-Z])[A-Z\d]{2,3}\s?\d{1,4}[A-Z]?$/i;
// Letters in any alphabet, with the spaces, hyphens, apostrophes and dots names use.
const NAME = /^\p{L}[\p{L}\p{M}' .’-]*$/u;

/**
 * A number the driver can ring: a UK number written from 0 (10 or 11 digits, such as
 * 07123 456789), or any number written in international form from + or 00 (a tourist's own
 * phone). A UK number in international form (+44) has 10 or 11 digits after the 44, without the 0.
 */
export function isCallablePhone(value: string) {
  const text = value.trim();
  if (!PHONE_CHARACTERS.test(text)) return false;
  const digits = text.replace(/\D/g, "");
  const international = text.startsWith("+")
    ? digits
    : digits.startsWith("00")
      ? digits.slice(2)
      : null;
  if (international === null) return /^0[1-9]\d{8,9}$/.test(digits);
  if (international.startsWith("44")) return /^44[1-9]\d{8,9}$/.test(international);
  return /^[1-9]\d{7,14}$/.test(international);
}

/** Only the fields the driver needs. Flight number and notes are optional. */
export const customerSchema = z.object({
  name: z
    .string()
    .check(
      z.trim(),
      z.minLength(2, "Enter your full name"),
      z.maxLength(80, "Keep your name under 80 characters"),
      z.regex(NAME, "Enter your name in letters"),
    ),
  phone: z
    .string()
    .check(
      z.trim(),
      z.minLength(1, "Enter your mobile number"),
      z.refine(
        isCallablePhone,
        "Enter a valid mobile number, e.g. 07123 456789 or +44 7123 456789",
      ),
    ),
  email: z
    .string()
    .check(
      z.trim(),
      z.minLength(1, "Enter your email for the confirmation"),
      z.maxLength(120, "Keep your email under 120 characters"),
      z.regex(EMAIL, "Enter a valid email address"),
    ),
  flightNumber: z.optional(
    z.string().check(
      z.trim(),
      z.refine(
        (value) => value === "" || FLIGHT_NUMBER.test(value),
        "Enter a flight number like EZY1234",
      ),
    ),
  ),
  notes: z.optional(
    z.string().check(z.trim(), z.maxLength(400, "Keep notes under 400 characters")),
  ),
});

export type CustomerDetails = z.infer<typeof customerSchema>;

export const bookingRequestSchema = z.extend(customerSchema, {
  quoteToken: z.string().check(z.minLength(10), z.maxLength(3100)),
  vehicle: z.enum(VEHICLE_IDS, { error: "Choose a car" }),
  // A preferred car within the class, or "" for no preference.
  model: z.optional(z.string().check(z.maxLength(60))),
  passengers: z
    .number({ error: "Choose the number of passengers" })
    .check(z.refine(Number.isInteger), z.gte(1), z.lte(8)),
  dateTime: pickupDateTimeSchema,
  payment: z.enum(PAYMENT_METHODS, { error: "Choose how you will pay" }),
});

export type BookingRequest = z.infer<typeof bookingRequestSchema>;

/** A confirmed booking, as it is sent to the owner and the customer. */
export type Booking = {
  reference: string;
  pickup: string;
  dropoff: string;
  miles: number;
  dateTime: string;
  vehicle: VehicleId;
  model?: string;
  passengers: number;
  price: number;
  name: string;
  phone: string;
  email: string;
  flightNumber?: string;
  notes?: string;
  payment: PaymentMethod;
  paid: boolean;
};

/** True when the model is one of the cars listed for this class (or no preference). */
export function isModelInClass(vehicle: VehicleId, model: string | undefined) {
  return !model || RATES[vehicle].models.includes(model);
}

const REFERENCE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** A short reference that is easy to read out on the phone, e.g. "AC-7K2M9Q". */
export function createBookingReference(random: (size: number) => Uint8Array) {
  const bytes = random(6);
  const code = Array.from(bytes, (byte) => REFERENCE_ALPHABET[byte % REFERENCE_ALPHABET.length]);
  return `AC-${code.join("")}`;
}

export function vehicleDescription(booking: Pick<Booking, "vehicle" | "model">) {
  const name = RATES[booking.vehicle].name;
  return booking.model ? `${name} (prefers ${booking.model})` : name;
}

export function paymentDescription(booking: Pick<Booking, "payment" | "paid" | "price">) {
  const price = formatPrice(booking.price);
  if (booking.payment === "card") {
    return booking.paid ? `${price}, paid online by card` : `${price}, card payment not completed`;
  }
  return `${price}, cash to the driver`;
}

/** The journey and customer, one fact per line: the body of every booking message. */
export function bookingLines(booking: Booking) {
  return [
    `Reference: ${booking.reference}`,
    `Pickup time: ${formatBookingDateTimeForDisplay(booking.dateTime)}`,
    `From: ${booking.pickup}`,
    `To: ${booking.dropoff}`,
    `Car: ${vehicleDescription(booking)}`,
    `Passengers: ${booking.passengers}`,
    `Price: ${paymentDescription(booking)} (${booking.miles} miles)`,
    `Name: ${booking.name}`,
    `Mobile: ${booking.phone}`,
    `Email: ${booking.email}`,
    ...(booking.flightNumber ? [`Flight: ${booking.flightNumber.toUpperCase()}`] : []),
    ...(booking.notes ? [`Notes: ${booking.notes}`] : []),
  ];
}
