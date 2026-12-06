import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { pickupDateTimeSchema } from "./booking-search";
import { formatBookingDateTimeForDisplay } from "./booking-time";

function firstError(value: string) {
  const result = pickupDateTimeSchema.safeParse(value);
  return result.success ? null : result.error.issues[0]?.message;
}

describe("pickupDateTimeSchema", () => {
  beforeEach(() => {
    // 10:00 UK time (GMT) on 6 December 2026.
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-06T10:00:00Z"));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("requires a date and time", () => {
    expect(firstError("")).toBe("Choose the pickup date and time");
  });

  it("accepts a quarter-hour time at least two hours ahead", () => {
    expect(firstError("2026-12-06T12:00")).toBeNull();
    expect(firstError("2027-11-25T16:30")).toBeNull();
  });

  it("refuses a pickup more than a year ahead", () => {
    expect(firstError("2027-12-06T09:45")).toBeNull();
    expect(firstError("2027-12-06T10:15")).toMatch(/up to a year ahead/);
    expect(firstError("2099-01-01T12:00")).toMatch(/up to a year ahead/);
  });

  it("refuses text that is not a date and time", () => {
    for (const value of [
      "tomorrow",
      "2027-01-01",
      "2027-01-01 12:00",
      "2027-13-01T12:00",
      "2027-01-01T24:00",
      "<script>",
    ]) {
      expect(firstError(value), value).toBe("Enter a valid date and time");
    }
  });

  it("refuses minutes that are not a quarter hour", () => {
    expect(firstError("2035-12-25T16:31")).toBe("Choose minutes in 15-minute increments");
  });

  it("refuses a past time and a time too soon to book online", () => {
    expect(firstError("2020-01-01T12:00")).toBe("Pickup date and time cannot be in the past");
    expect(firstError("2026-12-06T11:45")).toMatch(/at least 2 hours' notice/);
  });

  it("refuses a date that does not exist", () => {
    expect(firstError("2027-02-30T12:00")).toBe("Enter a valid date and time");
  });

  it("formats the date and time for messages", () => {
    expect(formatBookingDateTimeForDisplay("2035-12-25T16:30")).toBe("25 Dec 2035, 4:30 PM");
  });
});
