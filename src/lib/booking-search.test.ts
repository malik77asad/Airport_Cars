import { describe, expect, it } from "vitest";

import { formatQuoteRoute, UNSURE_TERMINAL } from "./booking-search";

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
