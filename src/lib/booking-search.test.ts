import { describe, expect, it } from "vitest";

import {
  bookingSearchSchema,
  buildWhatsAppUrl,
  formatQuoteRoute,
  UNSURE_TERMINAL,
} from "./booking-search";

describe("formatQuoteRoute", () => {
  it("places the airport after the address for journeys to the airport", () => {
    expect(formatQuoteRoute("to-airport", "Stockport", "Terminal 2")).toBe(
      "Stockport → Manchester Airport (Terminal 2)",
    );
  });

  it("places the airport before the address for journeys from the airport", () => {
    expect(formatQuoteRoute("from-airport", "Leeds", "Terminal 3")).toBe(
      "Manchester Airport (Terminal 3) → Leeds",
    );
  });

  it("labels an unknown airport terminal clearly", () => {
    expect(formatQuoteRoute("from-airport", "Bolton", UNSURE_TERMINAL)).toBe(
      "Manchester Airport (Terminal not sure) → Bolton",
    );
  });
});

const validBookingSearch = {
  direction: "to-airport" as const,
  location: "Stockport",
  terminal: "Terminal 2" as const,
  passengers: 2,
};

describe("optional booking date and time", () => {
  it("accepts a quote search without a date and time", () => {
    expect(bookingSearchSchema.safeParse(validBookingSearch).success).toBe(true);
  });

  it("accepts a future date and quarter-hour time", () => {
    expect(
      bookingSearchSchema.safeParse({ ...validBookingSearch, dateTime: "2035-12-25T16:30" })
        .success,
    ).toBe(true);
  });

  it("rejects a past date and time", () => {
    const result = bookingSearchSchema.safeParse({
      ...validBookingSearch,
      dateTime: "2020-01-01T12:00",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe("Pickup date and time cannot be in the past");
    }
  });

  it("includes a friendly date and time in WhatsApp messages when provided", () => {
    const url = new URL(buildWhatsAppUrl({ ...validBookingSearch, dateTime: "2035-12-25T16:30" }));

    expect(url.searchParams.get("text")).toContain("Date and time: 25 Dec 2035, 4:30 PM");
  });

  it("asks the user to confirm the date and time when omitted", () => {
    const url = new URL(buildWhatsAppUrl(validBookingSearch));

    expect(url.searchParams.get("text")).toContain("Date and time: To be confirmed");
  });
});
