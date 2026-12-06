import { describe, expect, it } from "vitest";

import {
  FIXED_MILES,
  formatPrice,
  getFare,
  modelList,
  RATES,
  roundRouteMiles,
  toPence,
  VEHICLE_IDS,
} from "./pricing";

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

describe("the client's tariff, checked mile by mile", () => {
  // The client's numbers, in whole pence so no rounding can hide a mistake.
  const tariff = {
    saloon: { first10: 3500, perMile: 180 },
    estate: { first10: 4000, perMile: 190 },
    executive: { first10: 5000, perMile: 210 },
    minibus: { first10: 6000, perMile: 250 },
  };

  it("uses exactly the client's rates", () => {
    expect(FIXED_MILES).toBe(10);
    for (const vehicle of VEHICLE_IDS) {
      expect(toPence(RATES[vehicle].fixed)).toBe(tariff[vehicle].first10);
      expect(toPence(RATES[vehicle].perMile)).toBe(tariff[vehicle].perMile);
    }
  });

  it("charges the right amount, to the penny, for every distance from 0 to 1,000 miles", () => {
    for (const vehicle of VEHICLE_IDS) {
      const { first10, perMile } = tariff[vehicle];
      for (let miles = 0; miles <= 1000; miles += 1) {
        const expected = first10 + Math.max(0, miles - 10) * perMile;
        expect(toPence(getFare(vehicle, miles)), `${vehicle} ${miles} miles`).toBe(expected);
        expect(getFare(vehicle, miles) * 100).toBeCloseTo(expected, 6);
      }
    }
  });

  it("never charges less for a longer trip, and never less than the first-10-miles price", () => {
    for (const vehicle of VEHICLE_IDS) {
      let previous = 0;
      for (let miles = 0; miles <= 300; miles += 1) {
        const fare = getFare(vehicle, miles);
        expect(fare).toBeGreaterThanOrEqual(previous);
        expect(fare).toBeGreaterThanOrEqual(RATES[vehicle].fixed);
        previous = fare;
      }
    }
  });

  it("charges a part mile as a whole mile, never less", () => {
    expect(roundRouteMiles(10.01)).toBe(11);
    expect(getFare("saloon", roundRouteMiles(10.01))).toBe(36.8);
    expect(roundRouteMiles(0.2)).toBe(1);
    expect(getFare("saloon", roundRouteMiles(0.2))).toBe(35);
  });

  it("refuses a distance that is not a real number", () => {
    for (const miles of [-1, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(() => getFare("saloon", miles)).toThrow();
      expect(() => roundRouteMiles(miles)).toThrow();
    }
  });

  it("refuses a car class that does not exist", () => {
    expect(() => getFare("limousine" as never, 20)).toThrow("Unknown vehicle");
  });

  it("shows pence the way a price is written", () => {
    expect(formatPrice(35)).toBe("£35");
    expect(formatPrice(36.8)).toBe("£36.80");
    expect(formatPrice(81.8)).toBe("£81.80");
    expect(formatPrice(getFare("estate", 13))).toBe("£45.70");
  });
});

describe("modelList", () => {
  it("names the cars in a class", () => {
    expect(modelList("saloon")).toBe("Toyota Prius or Toyota Corolla");
  });
});
