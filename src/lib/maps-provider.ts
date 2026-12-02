import "server-only";

const ORS_DIRECTIONS_URL = "https://api.heigit.org/openrouteservice/v2/directions/driving-car";
const ORS_AUTOCOMPLETE_URL = "https://api.heigit.org/pelias/v1/autocomplete";

export type Coordinates = {
  longitude: number;
  latitude: number;
};

export type PlaceSuggestion = {
  id: string;
  label: string;
  coordinates: Coordinates;
};

export type RouteDistance = {
  distanceMeters: number;
  durationSeconds?: number;
};

export type MapsProvider = {
  autocomplete(query: string): Promise<PlaceSuggestion[]>;
  getDrivingDistance(origin: Coordinates, destination: Coordinates): Promise<RouteDistance>;
};

type OrsFeatureCollection = {
  features?: Array<{
    geometry?: { coordinates?: [number, number] };
    properties?: { id?: string | number; label?: string };
  }>;
};

type GoogleAutocompleteResponse = {
  suggestions?: Array<{
    placePrediction?: {
      placeId?: string;
      text?: { text?: string };
    };
  }>;
};

type GooglePlaceResponse = {
  location?: { latitude?: number; longitude?: number };
};

type GoogleRoutesResponse = {
  routes?: Array<{
    distanceMeters?: number;
    duration?: string;
  }>;
};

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

const orsProvider: MapsProvider = {
  async autocomplete(query) {
    const url = new URL(ORS_AUTOCOMPLETE_URL);
    url.searchParams.set("text", query);
    url.searchParams.set("boundary.country", "GB");
    url.searchParams.set("size", "5");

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
      const id = feature.properties?.id;
      if (
        !coordinates ||
        !label ||
        !Number.isFinite(coordinates[0]) ||
        !Number.isFinite(coordinates[1])
      ) {
        return [];
      }
      return [
        {
          id: String(id ?? `${coordinates[0]},${coordinates[1]}`),
          label,
          coordinates: { longitude: coordinates[0], latitude: coordinates[1] },
        },
      ];
    });
  },

  async getDrivingDistance(origin, destination) {
    const response = await fetch(ORS_DIRECTIONS_URL, {
      method: "POST",
      headers: {
        Authorization: requiredEnv("ORS_API_KEY"),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        coordinates: [
          [origin.longitude, origin.latitude],
          [destination.longitude, destination.latitude],
        ],
        instructions: false,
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

const googleProvider: MapsProvider = {
  async autocomplete(query) {
    const key = requiredEnv("GOOGLE_MAPS_API_KEY");
    const response = await fetch("https://places.googleapis.com/v1/places:autocomplete", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": key,
        "X-Goog-FieldMask":
          "suggestions.placePrediction.placeId,suggestions.placePrediction.text.text",
      },
      body: JSON.stringify({ input: query, includedRegionCodes: ["gb"], languageCode: "en" }),
      cache: "no-store",
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) throw new Error(`Google Places autocomplete failed (${response.status})`);
    const data = (await response.json()) as GoogleAutocompleteResponse;

    const suggestions = await Promise.all(
      (data.suggestions || []).slice(0, 5).map(async ({ placePrediction }) => {
        const placeId = placePrediction?.placeId;
        const label = placePrediction?.text?.text;
        if (!placeId || !label) return null;
        const detailsResponse = await fetch(
          `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`,
          {
            headers: {
              "X-Goog-Api-Key": key,
              "X-Goog-FieldMask": "location",
            },
            cache: "no-store",
            signal: AbortSignal.timeout(8_000),
          },
        );
        if (!detailsResponse.ok) throw new Error("Google Place Details request failed");
        const details = (await detailsResponse.json()) as GooglePlaceResponse;
        const location = details.location;
        if (location?.latitude === undefined || location.longitude === undefined) {
          return null;
        }
        return {
          id: placeId,
          label,
          coordinates: { longitude: location.longitude, latitude: location.latitude },
        };
      }),
    );
    return suggestions.filter((item): item is PlaceSuggestion => item !== null);
  },

  async getDrivingDistance(origin, destination) {
    const response = await fetch("https://routes.googleapis.com/directions/v2:computeRoutes", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": requiredEnv("GOOGLE_MAPS_API_KEY"),
        "X-Goog-FieldMask": "routes.distanceMeters,routes.duration",
      },
      body: JSON.stringify({
        origin: {
          location: { latLng: { latitude: origin.latitude, longitude: origin.longitude } },
        },
        destination: {
          location: {
            latLng: { latitude: destination.latitude, longitude: destination.longitude },
          },
        },
        travelMode: "DRIVE",
        routingPreference: "TRAFFIC_AWARE",
        units: "IMPERIAL",
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`Google Routes API failed (${response.status})`);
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

export function getMapsProvider(): MapsProvider {
  const providerName = process.env.MAPS_PROVIDER || "ors";
  if (providerName === "ors") return orsProvider;
  if (providerName === "google") return googleProvider;
  throw new Error(`Unsupported MAPS_PROVIDER "${providerName}". Use "ors" or "google".`);
}

export const AIRPORT_COORDINATES: Coordinates = {
  longitude: -2.2749,
  latitude: 53.365,
};
