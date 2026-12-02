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

import { POST } from "./route";

const validQuote = {
  direction: "to-airport",
  address: "Stockport, UK",
  coordinates: { longitude: -2.157, latitude: 53.408 },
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
    body: JSON.stringify(body),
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
