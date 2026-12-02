import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { getMapsProvider } from "./maps-provider";

const apiKey = "test-ors-key";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("OpenRouteService provider", () => {
  it("uses the HeiGIT autocomplete endpoint with the expected query and authorization", async () => {
    vi.stubEnv("MAPS_PROVIDER", "ors");
    vi.stubEnv("ORS_API_KEY", apiKey);
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify({ features: [] }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    await getMapsProvider().autocomplete("Stockport");

    const [input, init] = fetchMock.mock.calls[0]!;
    const url = new URL(String(input));
    expect(`${url.origin}${url.pathname}`).toBe("https://api.heigit.org/pelias/v1/autocomplete");
    expect(url.searchParams.get("text")).toBe("Stockport");
    expect(url.searchParams.get("boundary.country")).toBe("GB");
    expect(url.searchParams.get("size")).toBe("5");
    expect(new Headers(init?.headers).get("Authorization")).toBe(apiKey);
  });

  it("logs only the autocomplete endpoint and status for a failed ORS response", async () => {
    vi.stubEnv("MAPS_PROVIDER", "ors");
    vi.stubEnv("ORS_API_KEY", apiKey);
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 410 }));
    vi.stubGlobal("fetch", fetchMock);
    const errorLog = vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(getMapsProvider().autocomplete("Leeds")).rejects.toThrow(
      "OpenRouteService geocoding failed (410)",
    );

    expect(errorLog).toHaveBeenCalledWith("OpenRouteService request failed", {
      endpoint: "autocomplete",
      status: 410,
    });
    expect(JSON.stringify(errorLog.mock.calls)).not.toContain(apiKey);
  });

  it("uses the HeiGIT directions endpoint and logs its name and status on failure", async () => {
    vi.stubEnv("MAPS_PROVIDER", "ors");
    vi.stubEnv("ORS_API_KEY", apiKey);
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 503 }));
    vi.stubGlobal("fetch", fetchMock);
    const errorLog = vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(
      getMapsProvider().getDrivingDistance(
        { longitude: -2.157, latitude: 53.408 },
        { longitude: -1.549, latitude: 53.8 },
      ),
    ).rejects.toThrow("OpenRouteService directions failed (503)");

    const [input, init] = fetchMock.mock.calls[0]!;
    expect(String(input)).toBe("https://api.heigit.org/openrouteservice/v2/directions/driving-car");
    expect(init?.method).toBe("POST");
    expect(new Headers(init?.headers).get("Authorization")).toBe(apiKey);
    expect(JSON.parse(String(init?.body))).toEqual({
      coordinates: [
        [-2.157, 53.408],
        [-1.549, 53.8],
      ],
      instructions: false,
    });
    expect(errorLog).toHaveBeenCalledWith("OpenRouteService request failed", {
      endpoint: "directions",
      status: 503,
    });
    expect(JSON.stringify(errorLog.mock.calls)).not.toContain(apiKey);
  });
});
