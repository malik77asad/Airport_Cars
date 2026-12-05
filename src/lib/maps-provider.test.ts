import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  getMapsProvider,
  GOOGLE_FREE_DAILY_CALLS,
  mapsProviderName,
  parseCoordinatesRef,
  routeProvider,
  searchProvider,
} from "./maps-provider";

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
    expect(url.searchParams.get("size")).toBe("6");
    expect(url.searchParams.get("focus.point.lat")).toBe("53.365");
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
      getMapsProvider().getDrivingDistance("ll:-2.157,53.408", "ll:-1.549,53.8"),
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

describe("Google provider", () => {
  it("is chosen automatically when a Google key is set", () => {
    vi.stubEnv("MAPS_PROVIDER", "");
    vi.stubEnv("GOOGLE_MAPS_API_KEY", "test-google-key");
    expect(mapsProviderName()).toBe("google");
  });

  it("returns place-ID refs from one autocomplete request, with no detail lookups", async () => {
    vi.stubEnv("MAPS_PROVIDER", "google");
    vi.stubEnv("GOOGLE_MAPS_API_KEY", "test-google-key");
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          suggestions: [
            {
              placePrediction: {
                placeId: "ChIJ2_UmUkxNekgRqmv-BDgUvtk",
                text: { text: "M1 1AE, Manchester, UK" },
              },
            },
            { placePrediction: { text: { text: "No place id" } } },
          ],
        }),
        { status: 200 },
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    const places = await getMapsProvider().autocomplete("M1 1AE", "session-token-123456");

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const body = JSON.parse(String(fetchMock.mock.calls[0]![1]?.body));
    expect(body).toMatchObject({
      input: "M1 1AE",
      includedRegionCodes: ["gb"],
      sessionToken: "session-token-123456",
    });
    expect(places).toEqual([
      {
        id: "ChIJ2_UmUkxNekgRqmv-BDgUvtk",
        label: "M1 1AE, Manchester, UK",
        ref: "gp:ChIJ2_UmUkxNekgRqmv-BDgUvtk",
      },
    ]);
  });

  it("routes between place IDs and coordinates", async () => {
    vi.stubEnv("MAPS_PROVIDER", "google");
    vi.stubEnv("GOOGLE_MAPS_API_KEY", "test-google-key");
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ routes: [{ distanceMeters: 57_000, duration: "2700s" }] }), {
        status: 200,
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const route = await getMapsProvider().getDrivingDistance(
      "gp:ChIJ2_UmUkxNekgRqmv-BDgUvtk",
      "ll:-1.548,53.796",
    );

    expect(route).toEqual({ distanceMeters: 57_000, durationSeconds: 2700 });
    const body = JSON.parse(String(fetchMock.mock.calls[0]![1]?.body));
    expect(body.origin).toEqual({ placeId: "ChIJ2_UmUkxNekgRqmv-BDgUvtk" });
    expect(body.destination).toEqual({
      location: { latLng: { latitude: 53.796, longitude: -1.548 } },
    });
  });
});

describe("staying inside Google's free monthly allowance", () => {
  function useGoogle(withOrs: boolean) {
    vi.stubEnv("MAPS_PROVIDER", "");
    vi.stubEnv("GOOGLE_MAPS_API_KEY", "test-google-key");
    vi.stubEnv("ORS_API_KEY", withOrs ? apiKey : "");
  }
  const google = () => {
    vi.stubEnv("MAPS_PROVIDER", "google");
    const provider = getMapsProvider();
    vi.stubEnv("MAPS_PROVIDER", "");
    return provider;
  };
  const ors = () => {
    vi.stubEnv("MAPS_PROVIDER", "ors");
    const provider = getMapsProvider();
    vi.stubEnv("MAPS_PROVIDER", "");
    return provider;
  };

  it("keeps a month of Google calls under the 10,000 free ones", () => {
    expect(GOOGLE_FREE_DAILY_CALLS * 31).toBeLessThan(10_000);
  });

  it("moves address search to free OpenRouteService once today's Google share is used", () => {
    useGoogle(true);
    const day = Date.UTC(2030, 0, 1, 12);
    for (let call = 0; call < GOOGLE_FREE_DAILY_CALLS; call += 1) {
      expect(searchProvider(day)).toBe(google());
    }
    expect(searchProvider(day)).toBe(ors());
    expect(searchProvider(day + 24 * 60 * 60 * 1000)).toBe(google());
  });

  it("refuses rather than pays when there is no free fallback", () => {
    useGoogle(false);
    const day = Date.UTC(2030, 1, 1, 12);
    for (let call = 0; call < GOOGLE_FREE_DAILY_CALLS; call += 1) searchProvider(day);
    expect(searchProvider(day)).toBeNull();
  });

  it("routes coordinate pairs on ORS and place IDs on Google within its share", () => {
    useGoogle(true);
    const day = Date.UTC(2030, 2, 1, 12);
    expect(routeProvider("ll:-2.157,53.408", "ll:-1.549,53.8", day)).toBe(ors());
    for (let call = 0; call < GOOGLE_FREE_DAILY_CALLS; call += 1) {
      expect(routeProvider("gp:ChIJ2_UmUkxNekgRqmv-BDgUvtk", "ll:-1.549,53.8", day)).toBe(google());
    }
    expect(routeProvider("gp:ChIJ2_UmUkxNekgRqmv-BDgUvtk", "ll:-1.549,53.8", day)).toBeNull();
  });
});

describe("place refs", () => {
  it("only accepts coordinates inside the UK", () => {
    expect(parseCoordinatesRef("ll:-2.2749,53.365")).toEqual({
      longitude: -2.2749,
      latitude: 53.365,
    });
    expect(parseCoordinatesRef("ll:-74.006,40.7128")).toBeNull();
    expect(parseCoordinatesRef("gp:abc")).toBeNull();
  });
});
