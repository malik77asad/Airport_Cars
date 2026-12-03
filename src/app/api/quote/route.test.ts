import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { getDrivingDistanceMock } = vi.hoisted(() => ({
  getDrivingDistanceMock: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/maps-provider", () => ({
  AIRPORT_COORDINATES: { longitude: -2.275, latitude: 53.365 },
  getMapsProvider: () => ({ getDrivingDistance: getDrivingDistanceMock }),
}));

vi.stubEnv("ORS_API_KEY", "test-only-signing-material");

import { signPlace } from "@/lib/place-token";

import { POST } from "./route";

const stockport = { longitude: -2.157, latitude: 53.408 };
const validQuote = {
  direction: "to-airport",
  address: "Stockport, UK",
  coordinates: stockport,
  placeToken: signPlace("Stockport, UK", stockport),
  terminal: "Terminal 2",
  passengers: 2,
};

function request(body: unknown, ip: string) {
  return new NextRequest("http://localhost/api/quote", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": ip,
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

beforeEach(() => {
  getDrivingDistanceMock.mockReset();
  getDrivingDistanceMock.mockResolvedValue({
    distanceMeters: 8 * 1609.344,
    durationSeconds: 900,
  });
});

describe("POST /api/quote date and time", () => {
  it("quotes with or without a date and keeps fares identical", async () => {
    const withoutDateResponse = await POST(request(validQuote, "192.0.2.1"));
    const withoutDate = await withoutDateResponse.json();
    const withDateResponse = await POST(
      request({ ...validQuote, dateTime: "2035-12-25T16:30" }, "192.0.2.2"),
    );
    const withDate = await withDateResponse.json();

    expect(withoutDateResponse.status).toBe(200);
    expect(withoutDate).not.toHaveProperty("dateTime");
    expect(withDateResponse.status).toBe(200);
    expect(withDate.dateTime).toBe("2035-12-25T16:30");
    expect(withoutDate.fares).toEqual(withDate.fares);
  });

  it("rejects minutes outside the supported quarter-hour options", async () => {
    const response = await POST(
      request({ ...validQuote, dateTime: "2035-12-25T16:31" }, "192.0.2.3"),
    );

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: "Choose minutes in 15-minute increments",
    });
    expect(getDrivingDistanceMock).not.toHaveBeenCalled();
  });

  it("rejects a past date and time", async () => {
    const response = await POST(
      request({ ...validQuote, dateTime: "2020-01-01T12:00" }, "192.0.2.4"),
    );

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: "Pickup date and time cannot be in the past",
    });
    expect(getDrivingDistanceMock).not.toHaveBeenCalled();
  });
});

describe("POST /api/quote price integrity", () => {
  it("rejects coordinates that were not signed for this address", async () => {
    const leeds = { longitude: -1.548, latitude: 53.796 };
    const forged = [
      // Leeds label with the signed Stockport coordinates swapped in.
      { ...validQuote, address: "Leeds, UK" },
      // Stockport label and token with other coordinates.
      { ...validQuote, coordinates: leeds },
      { ...validQuote, placeToken: "1.AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA" },
      { ...validQuote, placeToken: signPlace("Stockport, UK", stockport, Date.now() - 2 * 86_400_000) },
    ];
    for (const [index, body] of forged.entries()) {
      const response = await POST(request(body, `198.51.100.${index}`));
      expect(response.status).toBe(400);
      expect(await response.json()).toMatchObject({
        error: "Please choose your address from the suggestions again.",
      });
    }
    expect(getDrivingDistanceMock).not.toHaveBeenCalled();
  });

  it("ignores no client price: extra fields such as miles or price are refused", async () => {
    const response = await POST(
      request({ ...validQuote, miles: 1, price: 1, distanceMeters: 1 }, "198.51.100.20"),
    );
    expect(response.status).toBe(400);
    expect(getDrivingDistanceMock).not.toHaveBeenCalled();
  });

  it("refuses a body over the size limit without reading it all", async () => {
    const response = await POST(request("x".repeat(10_000), "198.51.100.21"));
    expect(response.status).toBe(413);
  });

  it("answers the same route from the cache", async () => {
    const otherPlace = { longitude: -2.2, latitude: 53.5 };
    const body = {
      ...validQuote,
      address: "Somewhere, UK",
      coordinates: otherPlace,
      placeToken: signPlace("Somewhere, UK", otherPlace),
    };
    const first = await (await POST(request(body, "198.51.100.30"))).json();
    const second = await (await POST(request({ ...body, passengers: 8 }, "198.51.100.31"))).json();
    expect(getDrivingDistanceMock).toHaveBeenCalledTimes(1);
    expect(second.fares).toEqual(first.fares);
  });
});
