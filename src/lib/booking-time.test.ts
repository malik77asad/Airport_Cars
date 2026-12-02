import { describe, expect, it } from "vitest";

import { buildBookingDateTime, formatBookingDateTimeForDisplay } from "./booking-time";

describe("buildBookingDateTime", () => {
  it.each([
    ["12", "00", "AM", "00"],
    ["12", "15", "PM", "12"],
    ["1", "00", "AM", "01"],
    ["11", "15", "AM", "11"],
    ["1", "30", "PM", "13"],
    ["11", "45", "PM", "23"],
  ])("converts %s:%s %s to a 24-hour time", (hour, minute, period, hour24) => {
    expect(buildBookingDateTime({ date: "2030-12-25", hour, minute, period }).dateTime).toBe(
      `2030-12-25T${hour24}:${minute}`,
    );
  });

  it("allows all date and time controls to be empty", () => {
    expect(buildBookingDateTime({ date: "", hour: "", minute: "", period: "" })).toEqual({});
  });

  it("requires a time when a date is selected", () => {
    expect(buildBookingDateTime({ date: "2030-12-25", hour: "", minute: "", period: "" })).toEqual({
      error: "Please choose the time as well, or clear the date.",
    });
  });

  it("requires a date when a complete time is selected", () => {
    expect(buildBookingDateTime({ date: "", hour: "4", minute: "30", period: "PM" })).toEqual({
      error: "Please choose a date, or clear the time.",
    });
  });

  it("requires all three time controls when only part of the time is selected", () => {
    expect(buildBookingDateTime({ date: "", hour: "4", minute: "", period: "PM" })).toEqual({
      error: "Please complete the time (hour, minutes and AM/PM).",
    });
  });
});

it("formats the converted value as a friendly 12-hour date and time", () => {
  expect(formatBookingDateTimeForDisplay("2030-12-25T16:30")).toBe("25 Dec 2030, 4:30 PM");
});
