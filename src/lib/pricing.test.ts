import { describe, expect, it } from "vitest";

import { getFare } from "./pricing";

describe("getFare", () => {
  it.each([
    [5, 35, 60],
    [10, 35, 60],
    [10.1, 35.18, 60.25],
    [25, 62, 97.5],
    [60, 125, 185],
  ])("calculates saloon and minibus fares at %s miles", (miles, saloon, minibus) => {
    expect(getFare("saloon", miles)).toBe(saloon);
    expect(getFare("minibus", miles)).toBe(minibus);
  });

  it("keeps the fixed fare through exactly 10 miles", () => {
    expect(getFare("estate", 10)).toBe(40);
    expect(getFare("executive", 10)).toBe(50);
  });
});
