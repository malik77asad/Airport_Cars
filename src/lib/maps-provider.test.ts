import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  freeSearchProvider,
  getMapsProvider,
  GOOGLE_FREE_DAILY_CALLS,
  mapsProviderName,
  parseCoordinatesRef,
  postcodeSearchProvider,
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
      radiuses: [1000, 1000],
    });
    expect(errorLog).toHaveBeenCalledWith("OpenRouteService request failed", {
      endpoint: "directions",
      status: 503,
    });
    expect(JSON.stringify(errorLog.mock.calls)).not.toContain(apiKey);
  });
});

describe("Google provider", () => {
  it("is never used just because a key is set: it needs a card, so it must be chosen", () => {
    vi.stubEnv("MAPS_PROVIDER", "");
    vi.stubEnv("GOOGLE_MAPS_API_KEY", "test-google-key");
    expect(mapsProviderName()).toBe("ors");
    vi.stubEnv("MAPS_PROVIDER", "google");
    expect(mapsProviderName()).toBe("google");
    vi.stubEnv("GOOGLE_MAPS_API_KEY", "");
    expect(mapsProviderName()).toBe("ors");
  });

  it("rejects an unknown MAPS_PROVIDER", () => {
    vi.stubEnv("MAPS_PROVIDER", "bing");
    expect(() => mapsProviderName()).toThrow('Unsupported MAPS_PROVIDER "bing"');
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
    vi.stubEnv("MAPS_PROVIDER", "google");
    vi.stubEnv("GOOGLE_MAPS_API_KEY", "test-google-key");
    vi.stubEnv("ORS_API_KEY", withOrs ? apiKey : "");
  }
  const google = () => getMapsProvider();

  it("keeps a month of Google calls under the 10,000 free ones", () => {
    expect(GOOGLE_FREE_DAILY_CALLS * 31).toBeLessThan(10_000);
  });

  it("moves address search to the free services once today's Google share is used", () => {
    useGoogle(true);
    const day = Date.UTC(2030, 0, 1, 12);
    for (let call = 0; call < GOOGLE_FREE_DAILY_CALLS; call += 1) {
      expect(searchProvider("Stockport", day)).toBe(google());
    }
    expect(searchProvider("Stockport", day)).toBe(freeSearchProvider);
    expect(searchProvider("Stockport", day + 24 * 60 * 60 * 1000)).toBe(google());
  });

  it("never sends a postcode to Google", () => {
    useGoogle(true);
    expect(searchProvider("SK1 3UA", Date.UTC(2030, 3, 1))).toBe(freeSearchProvider);
  });

  it("routes coordinate pairs on ORS and place IDs on Google within its share", () => {
    useGoogle(true);
    const day = Date.UTC(2030, 2, 1, 12);
    expect(routeProvider("ll:-2.157,53.408", "ll:-1.549,53.8", day)).toBe(getOrs());
    for (let call = 0; call < GOOGLE_FREE_DAILY_CALLS; call += 1) {
      expect(routeProvider("gp:ChIJ2_UmUkxNekgRqmv-BDgUvtk", "ll:-1.549,53.8", day)).toBe(google());
    }
    expect(routeProvider("gp:ChIJ2_UmUkxNekgRqmv-BDgUvtk", "ll:-1.549,53.8", day)).toBeNull();
  });
});

function getOrs() {
  vi.stubEnv("MAPS_PROVIDER", "ors");
  const provider = getMapsProvider();
  vi.stubEnv("MAPS_PROVIDER", "google");
  return provider;
}

describe("free search with no card (postcodes.io and OpenRouteService)", () => {
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

  it("finds a postcode on postcodes.io with no key and gives a routable ref", async () => {
    vi.stubEnv("MAPS_PROVIDER", "");
    vi.stubEnv("ORS_API_KEY", "");
    const fetchMock = vi.fn().mockResolvedValue(
      json({
        result: [
          {
            postcode: "M90 1QX",
            longitude: -2.27084,
            latitude: 53.361897,
            admin_district: "Manchester",
          },
          { postcode: "M90 9ZZ", longitude: null, latitude: null, admin_district: "Manchester" },
        ],
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const places = await searchProvider("m90 1qx").autocomplete("m90 1qx");

    const url = new URL(String(fetchMock.mock.calls[0]![0]));
    expect(`${url.origin}${url.pathname}`).toBe("https://api.postcodes.io/postcodes");
    expect(url.searchParams.get("q")).toBe("M90 1QX");
    expect(fetchMock.mock.calls[0]![1]?.headers).toBeUndefined();
    expect(places).toEqual([
      { id: "pc:M90 1QX", label: "M90 1QX, Manchester", ref: "ll:-2.270840,53.361897" },
    ]);
  });

  it("finds towns on postcodes.io when there is no ORS key, skipping hills and woods", async () => {
    vi.stubEnv("MAPS_PROVIDER", "");
    vi.stubEnv("ORS_API_KEY", "");
    const fetchMock = vi.fn().mockResolvedValue(
      json({
        result: [
          {
            code: "a",
            name_1: "Liverpool",
            local_type: "City",
            district_borough: "Liverpool",
            longitude: -2.978,
            latitude: 53.409,
          },
          {
            code: "b",
            name_1: "Liverpool Hill",
            local_type: "Hill Or Mountain",
            longitude: -2.9,
            latitude: 53.4,
          },
          {
            code: "c",
            name_1: "New York",
            local_type: "Village",
            county_unitary: "Lincolnshire",
            longitude: -0.14,
            latitude: 53.07,
          },
        ],
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const places = await freeSearchProvider.autocomplete("Liverpool");

    expect(String(fetchMock.mock.calls[0]![0])).toContain("https://api.postcodes.io/places?");
    // The airport by name first, then the city, then the village; never the hill.
    expect(places.map((place) => place.label)).toEqual([
      "Liverpool John Lennon Airport (LPL), Liverpool L24 1YD",
      "Liverpool Lime Street Station, Liverpool",
      "Liverpool",
      "New York, Lincolnshire",
    ]);
  });

  it("uses ORS for street addresses and falls back to towns when ORS is down", async () => {
    vi.stubEnv("MAPS_PROVIDER", "");
    vi.stubEnv("ORS_API_KEY", apiKey);
    vi.spyOn(console, "error").mockImplementation(() => {});
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(
        json({
          result: [
            {
              code: "s",
              name_1: "Stockport",
              local_type: "Town",
              longitude: -2.157,
              latitude: 53.408,
            },
          ],
        }),
      );
    vi.stubGlobal("fetch", fetchMock);

    const places = await freeSearchProvider.autocomplete("Stockport");

    expect(String(fetchMock.mock.calls[0]![0])).toContain("api.heigit.org/pelias");
    expect(String(fetchMock.mock.calls[1]![0])).toContain("api.postcodes.io/places");
    expect(places).toEqual([{ id: "os:s", label: "Stockport", ref: "ll:-2.157000,53.408000" }]);
  });

  it("does not spend ORS once its daily share is gone", async () => {
    vi.stubEnv("ORS_API_KEY", apiKey);
    const fetchMock = vi.fn().mockResolvedValue(json({ result: [] }));
    vi.stubGlobal("fetch", fetchMock);

    expect(await postcodeSearchProvider.autocomplete("Wigan")).toEqual([]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(String(fetchMock.mock.calls[0]![0])).toContain("api.postcodes.io/places");
  });

  it("treats an unknown postcode as no match, and a server fault as an error", async () => {
    vi.stubEnv("ORS_API_KEY", "");
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json({ error: "Not found" }, 404)));
    expect(await freeSearchProvider.autocomplete("ZZ9 9ZZ")).toEqual([]);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 500 })));
    await expect(freeSearchProvider.autocomplete("ZZ9 9ZZ")).rejects.toThrow("postcodes.io");
  });

  it("always finds Manchester Airport, even when every free service is down", async () => {
    vi.stubEnv("ORS_API_KEY", "");
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    for (const query of ["Manchester Airport", "manc air", "MAN", "ringway"]) {
      const [first] = await freeSearchProvider.autocomplete(query);
      expect(first, query).toMatchObject({
        id: "lm:man",
        label: "Manchester Airport (MAN), Manchester M90 1QX",
      });
    }
    await expect(freeSearchProvider.autocomplete("Wigan")).rejects.toThrow("offline");
  });

  it("puts the bigger and nearer town first", async () => {
    vi.stubEnv("ORS_API_KEY", "");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        json({
          result: [
            {
              code: "1",
              name_1: "Bolton",
              local_type: "Village",
              county_unitary: "Cumberland",
              longitude: -2.6,
              latitude: 54.6,
            },
            {
              code: "2",
              name_1: "Boltongate",
              local_type: "Hamlet",
              county_unitary: "Cumberland",
              longitude: -3.2,
              latitude: 54.75,
            },
            {
              code: "3",
              name_1: "Bolton",
              local_type: "Town",
              district_borough: "Bolton",
              longitude: -2.43,
              latitude: 53.58,
            },
            {
              code: "4",
              name_1: "Bolton",
              local_type: "Village",
              county_unitary: "East Lothian",
              longitude: -2.79,
              latitude: 55.92,
            },
          ],
        }),
      ),
    );
    const places = await freeSearchProvider.autocomplete("Bolt");
    expect(places.map((place) => place.label)).toEqual([
      "Bolton",
      "Bolton, Cumberland",
      "Bolton, East Lothian",
      "Boltongate, Cumberland",
    ]);
  });

  it("for the first half of a postcode, lists only that district", async () => {
    vi.stubEnv("ORS_API_KEY", "");
    const fetchMock = vi.fn().mockResolvedValue(
      json({
        result: [
          {
            postcode: "SK10 1AA",
            longitude: -2.13,
            latitude: 53.26,
            admin_district: "Cheshire East",
          },
          { postcode: "SK1 1AA", longitude: -2.15, latitude: 53.41, admin_district: "Stockport" },
        ],
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const places = await freeSearchProvider.autocomplete("sk1");
    expect(places.map((place) => place.label)).toEqual(["SK1 1AA, Stockport"]);
    expect(new URL(String(fetchMock.mock.calls[0]![0])).searchParams.get("limit")).toBe("100");
  });

  it("refuses a route when there is no way to work it out, rather than guess", () => {
    vi.stubEnv("MAPS_PROVIDER", "");
    vi.stubEnv("ORS_API_KEY", "");
    expect(routeProvider("ll:-2.157,53.408", "ll:-1.549,53.8")).toBeNull();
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
