import { describe, expect, it } from "vitest";

import { bookingDateTimeSchema, formatQuoteRoute, UNSURE_TERMINAL } from "./booking-search";
import { formatBookingDateTimeForDisplay } from "./booking-time";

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

describe("optional booking date and time", () => {
  it("accepts a quote without a date and time", () => {
    expect(bookingDateTimeSchema.safeParse(undefined).success).toBe(true);
    expect(bookingDateTimeSchema.safeParse("").success).toBe(true);
  });

  it("accepts a future date and quarter-hour time", () => {
    expect(bookingDateTimeSchema.safeParse("2035-12-25T16:30").success).toBe(true);
  });

  it("rejects a past date and time", () => {
    const result = bookingDateTimeSchema.safeParse("2020-01-01T12:00");

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe("Pickup date and time cannot be in the past");
    }
  });

  it("formats the date and time friendly for the WhatsApp message", () => {
    expect(formatBookingDateTimeForDisplay("2035-12-25T16:30")).toBe("25 Dec 2035, 4:30 PM");
  });
});
