import { describe, expect, it } from "vitest";

import { getFare, modelList, roundRouteMiles, toPence } from "./pricing";

describe("getFare", () => {
  it.each([
    [5, 35, 60],
    [10, 35, 60],
    [11, 36.8, 62.5],
    [25, 62, 97.5],
    [60, 125, 185],
  ])("calculates saloon and minibus fares at %s miles", (miles, saloon, minibus) => {
    expect(getFare("saloon", miles)).toBe(saloon);
    expect(getFare("minibus", miles)).toBe(minibus);
  });

  it("charges the minimum fare for the first 10 miles of every class", () => {
    expect(getFare("saloon", 10)).toBe(35);
    expect(getFare("estate", 10)).toBe(40);
    expect(getFare("executive", 10)).toBe(50);
    expect(getFare("minibus", 10)).toBe(60);
  });

  it("adds each class's rate per mile from the 11th mile", () => {
    // Liverpool to Manchester Airport, 36 miles by road.
    expect(getFare("saloon", 36)).toBe(81.8);
    expect(getFare("estate", 36)).toBe(89.4);
    expect(getFare("executive", 36)).toBe(104.6);
    expect(getFare("minibus", 36)).toBe(125);
  });

  it("rounds route miles up to whole miles", () => {
    expect(roundRouteMiles(35.2)).toBe(36);
    expect(roundRouteMiles(36)).toBe(36);
  });

  it("charges cards in whole pence", () => {
    expect(toPence(81.8)).toBe(8180);
    expect(toPence(104.6)).toBe(10460);
  });
});

describe("modelList", () => {
  it("names the cars in a class", () => {
    expect(modelList("saloon")).toBe("Toyota Prius or Toyota Corolla");
  });
});
