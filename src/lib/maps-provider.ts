import "server-only";

import { findPostcodes, findTowns, looksLikePostcode, type FoundPlace } from "@/lib/postcodes";
import { DailyBudget } from "@/lib/request-guard";

const ORS_DIRECTIONS_URL = "https://api.heigit.org/openrouteservice/v2/directions/driving-car";
const ORS_AUTOCOMPLETE_URL = "https://api.heigit.org/pelias/v1/autocomplete";
const GOOGLE_AUTOCOMPLETE_URL = "https://places.googleapis.com/v1/places:autocomplete";
const GOOGLE_ROUTES_URL = "https://routes.googleapis.com/directions/v2:computeRoutes";

export type Coordinates = {
  longitude: number;
  latitude: number;
};

/*
 * A place is passed around as a short "ref" string the provider can route from:
 * - Google: "gp:<placeId>" (the Routes API takes a place ID directly, so no Place Details call
 *   is needed for each suggestion; that keeps every search to one billed request)
 * - OpenRouteService: "ll:<longitude>,<latitude>"
 * Refs are always signed by /api/places before the browser sees them (see place-token).
 */
export type PlaceRef = string;

export type PlaceSuggestion = {
  id: string;
  label: string;
  ref: PlaceRef;
};

export type RouteDistance = {
  distanceMeters: number;
  durationSeconds?: number;
};

export type MapsProvider = {
  autocomplete(query: string, sessionToken?: string): Promise<PlaceSuggestion[]>;
  getDrivingDistance(origin: PlaceRef, destination: PlaceRef): Promise<RouteDistance>;
};

/** Manchester Airport. Searches are biased towards it so local results come first. */
export const AIRPORT_COORDINATES: Coordinates = { longitude: -2.2749, latitude: 53.365 };
const SEARCH_BIAS_RADIUS_M = 50_000;

const UK_BOUNDS = { minLongitude: -8.7, maxLongitude: 1.9, minLatitude: 49.8, maxLatitude: 60.9 };
const COORDINATE_REF = /^ll:(-?\d{1,3}(?:\.\d+)?),(-?\d{1,2}(?:\.\d+)?)$/;
const GOOGLE_REF = /^gp:([\w-]{10,300})$/;

export function coordinatesRef({ longitude, latitude }: Coordinates): PlaceRef {
  return `ll:${longitude.toFixed(6)},${latitude.toFixed(6)}`;
}

/** The coordinates in an "ll:" ref, or null when it is not one or lies outside the UK. */
export function parseCoordinatesRef(ref: string): Coordinates | null {
  const match = COORDINATE_REF.exec(ref);
  if (!match) return null;
  const longitude = Number(match[1]);
  const latitude = Number(match[2]);
  const inUk =
    longitude >= UK_BOUNDS.minLongitude &&
    longitude <= UK_BOUNDS.maxLongitude &&
    latitude >= UK_BOUNDS.minLatitude &&
    latitude <= UK_BOUNDS.maxLatitude;
  return inUk ? { longitude, latitude } : null;
}

function parseGoogleRef(ref: string) {
  return GOOGLE_REF.exec(ref)?.[1] ?? null;
}

function requiredEnv(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not configured`);
  return value;
}

function parseDurationSeconds(value: unknown) {
  if (typeof value !== "string") return undefined;
  const match = /^(\d+(?:\.\d+)?)s$/.exec(value);
  return match ? Number(match[1]) : undefined;
}

type OrsFeatureCollection = {
  features?: Array<{
    geometry?: { coordinates?: [number, number] };
    properties?: { id?: string | number; label?: string };
  }>;
};

const orsProvider: MapsProvider = {
  async autocomplete(query) {
    const url = new URL(ORS_AUTOCOMPLETE_URL);
    url.searchParams.set("text", query);
    url.searchParams.set("boundary.country", "GB");
    url.searchParams.set("focus.point.lon", String(AIRPORT_COORDINATES.longitude));
    url.searchParams.set("focus.point.lat", String(AIRPORT_COORDINATES.latitude));
    url.searchParams.set("size", "6");

    const response = await fetch(url, {
      headers: { Authorization: requiredEnv("ORS_API_KEY") },
      cache: "no-store",
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) {
      console.error("OpenRouteService request failed", {
        endpoint: "autocomplete",
        status: response.status,
      });
      throw new Error(`OpenRouteService geocoding failed (${response.status})`);
    }
    const data = (await response.json()) as OrsFeatureCollection;

    return (data.features || []).flatMap((feature) => {
      const coordinates = feature.geometry?.coordinates;
      const label = feature.properties?.label;
      if (!coordinates || !label) return [];
      const [longitude, latitude] = coordinates;
      if (!parseCoordinatesRef(coordinatesRef({ longitude, latitude }))) return [];
      const ref = coordinatesRef({ longitude, latitude });
      return [{ id: String(feature.properties?.id ?? ref), label, ref }];
    });
  },

  async getDrivingDistance(origin, destination) {
    const from = parseCoordinatesRef(origin);
    const to = parseCoordinatesRef(destination);
    if (!from || !to) throw new Error("OpenRouteService needs coordinate place refs");

    const response = await fetch(ORS_DIRECTIONS_URL, {
      method: "POST",
      headers: {
        Authorization: requiredEnv("ORS_API_KEY"),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        coordinates: [
          [from.longitude, from.latitude],
          [to.longitude, to.latitude],
        ],
        instructions: false,
        // A town's or postcode's centre can sit in a park or a field; start from the nearest road
        // within 1 km instead of failing (the default search reaches only 350 m).
        radiuses: [1000, 1000],
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) {
      console.error("OpenRouteService request failed", {
        endpoint: "directions",
        status: response.status,
      });
      throw new Error(`OpenRouteService directions failed (${response.status})`);
    }
    const data = (await response.json()) as {
      routes?: Array<{ summary?: { distance?: number; duration?: number } }>;
    };
    const summary = data.routes?.[0]?.summary;
    if (!summary?.distance || summary.distance <= 0) {
      throw new Error("OpenRouteService returned no driving route");
    }
    return { distanceMeters: summary.distance, durationSeconds: summary.duration };
  },
};

type GoogleAutocompleteResponse = {
  suggestions?: Array<{
    placePrediction?: { placeId?: string; text?: { text?: string } };
  }>;
};

type GoogleRoutesResponse = {
  routes?: Array<{ distanceMeters?: number; duration?: string }>;
};

function googleWaypoint(ref: PlaceRef) {
  const placeId = parseGoogleRef(ref);
  if (placeId) return { placeId };
  const coordinates = parseCoordinatesRef(ref);
  if (coordinates) {
    return {
      location: {
        latLng: { latitude: coordinates.latitude, longitude: coordinates.longitude },
      },
    };
  }
  throw new Error("Unknown place ref");
}

const googleProvider: MapsProvider = {
  async autocomplete(query, sessionToken) {
    const response = await fetch(GOOGLE_AUTOCOMPLETE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": requiredEnv("GOOGLE_MAPS_API_KEY"),
        "X-Goog-FieldMask":
          "suggestions.placePrediction.placeId,suggestions.placePrediction.text.text",
      },
      body: JSON.stringify({
        input: query,
        includedRegionCodes: ["gb"],
        languageCode: "en-GB",
        regionCode: "gb",
        locationBias: {
          circle: {
            center: {
              latitude: AIRPORT_COORDINATES.latitude,
              longitude: AIRPORT_COORDINATES.longitude,
            },
            radius: SEARCH_BIAS_RADIUS_M,
          },
        },
        ...(sessionToken ? { sessionToken } : {}),
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) {
      console.error("Google Places request failed", { status: response.status });
      throw new Error(`Google Places autocomplete failed (${response.status})`);
    }
    const data = (await response.json()) as GoogleAutocompleteResponse;

    return (data.suggestions || []).flatMap(({ placePrediction }) => {
      const placeId = placePrediction?.placeId;
      const label = placePrediction?.text?.text;
      if (!placeId || !label) return [];
      const ref = `gp:${placeId}`;
      return GOOGLE_REF.test(ref) ? [{ id: placeId, label, ref }] : [];
    });
  },

  async getDrivingDistance(origin, destination) {
    const response = await fetch(GOOGLE_ROUTES_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": requiredEnv("GOOGLE_MAPS_API_KEY"),
        "X-Goog-FieldMask": "routes.distanceMeters,routes.duration",
      },
      body: JSON.stringify({
        origin: googleWaypoint(origin),
        destination: googleWaypoint(destination),
        travelMode: "DRIVE",
        // Distance is what is charged, so the traffic-free route keeps a quote stable all day.
        routingPreference: "TRAFFIC_UNAWARE",
        units: "IMPERIAL",
        regionCode: "gb",
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) {
      console.error("Google Routes request failed", { status: response.status });
      throw new Error(`Google Routes API failed (${response.status})`);
    }
    const data = (await response.json()) as GoogleRoutesResponse;
    const route = data.routes?.[0];
    if (!route?.distanceMeters || route.distanceMeters <= 0) {
      throw new Error("Google Routes returned no driving route");
    }
    return {
      distanceMeters: route.distanceMeters,
      durationSeconds: parseDurationSeconds(route.duration),
    };
  },
};

/*
 * The free set-up needs no card anywhere: postcodes and towns from postcodes.io (no key), street
 * addresses and road miles from OpenRouteService (a free account, no card). Google is used only
 * when MAPS_PROVIDER is "google" on purpose, because Google needs a card on a Google Cloud billing
 * account even inside its free allowance.
 */
export function mapsProviderName(): "google" | "ors" {
  const chosen = process.env.MAPS_PROVIDER;
  if (!chosen || chosen === "ors") return "ors";
  if (chosen === "google") return process.env.GOOGLE_MAPS_API_KEY ? "google" : "ors";
  throw new Error(`Unsupported MAPS_PROVIDER "${chosen}". Use "ors" or "google".`);
}

export function getMapsProvider(): MapsProvider {
  return mapsProviderName() === "google" ? googleProvider : orsProvider;
}

function orsConfigured() {
  return Boolean(process.env.ORS_API_KEY);
}

function toSuggestions(places: FoundPlace[]): PlaceSuggestion[] {
  return places.flatMap(({ id, label, longitude, latitude }) => {
    const ref = coordinatesRef({ longitude, latitude });
    return parseCoordinatesRef(ref) ? [{ id, label, ref }] : [];
  });
}

/*
 * Airports and main stations, found by name with no lookup at all, so "Manchester Airport"
 * always works even when every free service is busy. One point per place: the price is by road
 * miles, and the terminals are close together.
 */
const LANDMARKS: (FoundPlace & { words: string })[] = [
  {
    id: "lm:man",
    label: "Manchester Airport (MAN), Manchester M90 1QX",
    ...AIRPORT_COORDINATES,
    words: "manchester airport man ringway terminal",
  },
  {
    id: "lm:lpl",
    label: "Liverpool John Lennon Airport (LPL), Liverpool L24 1YD",
    // The terminal's postcode point, on the access road (the airfield itself has no road to route to).
    longitude: -2.855451,
    latitude: 53.337276,
    words: "liverpool john lennon airport lpl speke",
  },
  {
    id: "lm:lba",
    label: "Leeds Bradford Airport (LBA), Leeds LS19 7TU",
    longitude: -1.662777,
    latitude: 53.870365,
    words: "leeds bradford airport lba yeadon",
  },
  {
    id: "lm:mcv",
    label: "Manchester Piccadilly Station, Manchester",
    longitude: -2.2309,
    latitude: 53.4774,
    words: "manchester piccadilly station railway train",
  },
  {
    id: "lm:lim",
    label: "Liverpool Lime Street Station, Liverpool",
    longitude: -2.9779,
    latitude: 53.4076,
    words: "liverpool lime street station railway train",
  },
];

/** Landmarks where every word typed starts one of the landmark's words: "manc air", "MAN". */
export function findLandmarks(query: string) {
  const typed = query.toLowerCase().match(/[a-z0-9]+/g) || [];
  if (typed.length === 0) return [];
  return LANDMARKS.filter(({ words }) => {
    const own = words.split(" ");
    return typed.every((word) => own.some((candidate) => candidate.startsWith(word)));
  });
}

async function freeSearch(query: string, useOrs: boolean): Promise<PlaceSuggestion[]> {
  const landmarks = toSuggestions(findLandmarks(query));
  const others = await freeLookup(query, useOrs).catch((error: unknown) => {
    // A landmark already matched is a useful answer on its own.
    if (landmarks.length === 0) throw error;
    console.error("Free address search failed", error);
    return [];
  });
  return [...landmarks, ...others].slice(0, 6);
}

async function freeLookup(query: string, useOrs: boolean) {
  if (looksLikePostcode(query)) {
    const postcodes = toSuggestions(await findPostcodes(query));
    if (postcodes.length > 0 || !useOrs) return postcodes;
  }
  if (useOrs) {
    try {
      const places = await orsProvider.autocomplete(query);
      if (places.length > 0) return places;
    } catch (error) {
      console.error("Falling back to town search", error);
    }
  }
  return toSuggestions(await findTowns(query, AIRPORT_COORDINATES));
}

const routeWithOrs: MapsProvider["getDrivingDistance"] = (origin, destination) =>
  orsProvider.getDrivingDistance(origin, destination);

/**
 * Address search on free services only. A postcode goes to postcodes.io, which knows every UK
 * postcode; anything else to OpenRouteService for streets and landmarks, with towns from
 * postcodes.io when ORS has no key, finds nothing or is down.
 */
export const freeSearchProvider: MapsProvider = {
  autocomplete: (query) => freeSearch(query, orsConfigured()),
  getDrivingDistance: routeWithOrs,
};

/** Postcodes and towns only, for when today's OpenRouteService share is spent. No allowance. */
export const postcodeSearchProvider: MapsProvider = {
  autocomplete: (query) => freeSearch(query, false),
  getDrivingDistance: routeWithOrs,
};

/*
 * Only when Google is chosen on purpose (see mapsProviderName). Google charges nothing for the
 * first 10,000 calls a month of each product used here (Places "Autocomplete Requests" and Routes
 * "Compute Routes Essentials"). This server spends at most GOOGLE_FREE_DAILY_CALLS of each a day
 * (31 x 300 = 9,300 a month); past that, the free services take over. The counts live in one
 * instance's memory, so the hard cap is the daily quota set on the key in Google Cloud (README).
 */
export const GOOGLE_FREE_DAILY_CALLS = 300;
const googleSearchBudget = new DailyBudget(GOOGLE_FREE_DAILY_CALLS);
const googleRouteBudget = new DailyBudget(GOOGLE_FREE_DAILY_CALLS);

/** Who answers an address search now. Postcodes always go to the free postcodes.io. */
export function searchProvider(query = "", now = Date.now()): MapsProvider {
  if (mapsProviderName() === "ors" || looksLikePostcode(query)) return freeSearchProvider;
  return googleSearchBudget.take(now) ? googleProvider : freeSearchProvider;
}

/**
 * Who works out a route. Two coordinate refs (every place the free search finds) go to ORS; a
 * Google place ID can only be routed by Google, within today's free share.
 */
export function routeProvider(
  origin: PlaceRef,
  destination: PlaceRef,
  now = Date.now(),
): MapsProvider | null {
  const coordinatesOnly = Boolean(parseCoordinatesRef(origin) && parseCoordinatesRef(destination));
  if (coordinatesOnly && orsConfigured()) return orsProvider;
  if (mapsProviderName() !== "google") return null;
  return googleRouteBudget.take(now) ? googleProvider : null;
}
