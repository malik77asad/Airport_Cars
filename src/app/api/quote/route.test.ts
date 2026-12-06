import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { getDrivingDistanceMock } = vi.hoisted(() => ({
  getDrivingDistanceMock: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/maps-provider", () => ({
  routeProvider: () => ({ getDrivingDistance: getDrivingDistanceMock }),
}));

vi.stubEnv("ORS_API_KEY", "test-only-signing-material");

import { signPlace, verifyQuote } from "@/lib/place-token";

import { POST } from "./route";

function place(label: string, ref: string) {
  return { label, ref, token: signPlace(label, ref) };
}

const stockport = place("Stockport, UK", "ll:-2.157000,53.408000");
const airport = place(
  "Manchester Airport (MAN), Manchester M90 1QX, UK",
  "gp:ChIJ-manchester-airport",
);
const validQuote = { pickup: stockport, dropoff: airport, passengers: 2 };

function request(body: unknown, ip: string) {
  return new NextRequest("http://localhost/api/quote", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

beforeEach(() => {
  getDrivingDistanceMock.mockReset();
  getDrivingDistanceMock.mockResolvedValue({
    distanceMeters: 35.2 * 1609.344,
    durationSeconds: 2640,
  });
});

describe("POST /api/quote", () => {
  it("prices every class from the road distance between the two places", async () => {
    const response = await POST(request(validQuote, "192.0.2.1"));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(getDrivingDistanceMock).toHaveBeenCalledWith(stockport.ref, airport.ref);
    expect(data.miles).toBe(36);
    expect(data.fares.map((fare: { price: number }) => fare.price)).toEqual([
      81.8, 89.4, 104.6, 125,
    ]);
  });

  it("returns a signed quote the booking can trust", async () => {
    const data = await (await POST(request(validQuote, "192.0.2.2"))).json();
    expect(verifyQuote(data.quoteToken)).toEqual({
      pickup: stockport.label,
      dropoff: airport.label,
      miles: 36,
      durationSeconds: 2640,
    });
    expect(verifyQuote(data.quoteToken.replace(/^.{4}/, "AAAA"))).toBeNull();
  });

  it("works between two addresses that are not airports", async () => {
    const leeds = place("Leeds LS1 4AP, UK", "ll:-1.548000,53.796000");
    const response = await POST(request({ ...validQuote, dropoff: leeds }, "192.0.2.3"));
    expect(response.status).toBe(200);
  });

  it("refuses the same place as pickup and drop-off", async () => {
    const response = await POST(request({ ...validQuote, dropoff: stockport }, "192.0.2.4"));
    expect(response.status).toBe(400);
    expect(getDrivingDistanceMock).not.toHaveBeenCalled();
  });
});

describe("POST /api/quote price integrity", () => {
  it("refuses places that were not signed by the address search", async () => {
    const forged = [
      { ...validQuote, pickup: { ...stockport, label: "Leeds, UK" } },
      { ...validQuote, pickup: { ...stockport, ref: "ll:-1.548000,53.796000" } },
      {
        ...validQuote,
        dropoff: { ...airport, token: "1.AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA" },
      },
      {
        ...validQuote,
        pickup: {
          ...stockport,
          token: signPlace(stockport.label, stockport.ref, Date.now() - 2 * 86_400_000),
        },
      },
    ];
    for (const [index, body] of forged.entries()) {
      const response = await POST(request(body, `198.51.100.${index}`));
      expect(response.status).toBe(400);
      expect(await response.json()).toMatchObject({
        error: "Please choose both addresses from the suggestions again.",
      });
    }
    expect(getDrivingDistanceMock).not.toHaveBeenCalled();
  });

  it("refuses extra fields such as miles or price", async () => {
    const response = await POST(request({ ...validQuote, miles: 1, price: 1 }, "198.51.100.20"));
    expect(response.status).toBe(400);
    expect(getDrivingDistanceMock).not.toHaveBeenCalled();
  });

  it("refuses a wrong number of passengers or a broken request", async () => {
    const bad: unknown[] = [
      { ...validQuote, passengers: 0 },
      { ...validQuote, passengers: -2 },
      { ...validQuote, passengers: 9 },
      { ...validQuote, passengers: 2.5 },
      { ...validQuote, passengers: "two" },
      { pickup: stockport, passengers: 2 },
      { ...validQuote, dropoff: { label: "Leeds" } },
      { ...validQuote, pickup: "Stockport" },
      "not json",
      "",
      [],
      null,
    ];
    for (const [index, body] of bad.entries()) {
      const response = await POST(
        request(typeof body === "string" ? body : JSON.stringify(body), `198.51.101.${index}`),
      );
      expect(response.status, JSON.stringify(body)).toBe(400);
    }
    expect(getDrivingDistanceMock).not.toHaveBeenCalled();
  });

  it("gives no price when no driving route is found", async () => {
    getDrivingDistanceMock.mockRejectedValueOnce(new Error("no route"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const response = await POST(
      request(
        { ...validQuote, dropoff: place("Hull, UK", "ll:-0.336000,53.744000") },
        "198.51.102.1",
      ),
    );
    const data = await response.json();
    expect(response.status).toBe(502);
    expect(data.fares).toBeUndefined();
    expect(data.quoteToken).toBeUndefined();
  });

  it("refuses a body over the size limit", async () => {
    const response = await POST(request("x".repeat(10_000), "198.51.100.21"));
    expect(response.status).toBe(413);
  });

  it("answers the same route from the cache", async () => {
    const other = place("Bolton, UK", "ll:-2.428000,53.578000");
    const body = { ...validQuote, pickup: other };
    const first = await (await POST(request(body, "198.51.100.30"))).json();
    const second = await (await POST(request({ ...body, passengers: 8 }, "198.51.100.31"))).json();
    expect(getDrivingDistanceMock).toHaveBeenCalledTimes(1);
    expect(second.fares).toEqual(first.fares);
  });
});
