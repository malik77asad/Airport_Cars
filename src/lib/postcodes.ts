import "server-only";

/*
 * UK postcodes and town names from postcodes.io: free, open source, no account, no key and no
 * card. The data is open government data (Ordnance Survey, Royal Mail and ONS, under the Open
 * Government Licence), so the site shows the credit line in POSTCODE_DATA_CREDIT.
 *
 * A postcode is found by its centre point, which is within a street or two of every address in
 * it: close enough for a road-mile price.
 */

const POSTCODES_URL = "https://api.postcodes.io/postcodes";
const PLACES_URL = "https://api.postcodes.io/places";
const LIMIT = 6;

export const POSTCODE_DATA_CREDIT =
  "Contains OS data © Crown copyright and database right. Contains Royal Mail data © Royal Mail copyright and database right. Contains National Statistics data © Crown copyright and database right.";

export type FoundPlace = { id: string; label: string; longitude: number; latitude: number };

// A whole postcode ("SK1 3UA") or its start ("SK1", "SK1 3", "SK13U"), as people type it.
const POSTCODE_START = /^[A-Z]{1,2}\d[A-Z\d]?(?:\s*\d[A-Z]{0,2})?$/i;
const OUTCODE_ONLY = /^[A-Z]{1,2}\d[A-Z\d]?$/i;

/** True for text that can only be a UK postcode, whole or partly typed. */
export function looksLikePostcode(text: string) {
  return POSTCODE_START.test(text.trim());
}

async function getJson<T>(url: URL, what: string): Promise<T | null> {
  const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(8_000) });
  // postcodes.io answers 404 for a postcode or place it does not know; that is no match, not a fault.
  if (response.status === 404) return null;
  if (!response.ok) {
    console.error("postcodes.io request failed", { endpoint: what, status: response.status });
    throw new Error(`postcodes.io ${what} failed (${response.status})`);
  }
  return (await response.json()) as T;
}

type PostcodeResult = {
  postcode?: string;
  longitude?: number | null;
  latitude?: number | null;
  admin_district?: string | null;
};

/**
 * Postcodes that start with the text, with the district each is in: "M90 1QX, Manchester". For
 * the first half alone ("SK1"), only postcodes in that district: postcodes.io matches by prefix,
 * so "SK1" would otherwise list SK10 first.
 */
export async function findPostcodes(text: string): Promise<FoundPlace[]> {
  const query = text.trim().toUpperCase();
  const outcodeOnly = OUTCODE_ONLY.test(query);
  const url = new URL(POSTCODES_URL);
  url.searchParams.set("q", query);
  url.searchParams.set("limit", outcodeOnly ? "100" : String(LIMIT));
  const data = await getJson<{ result?: PostcodeResult[] | null }>(url, "postcodes");

  const results = (data?.result || []).filter(
    (result) => !outcodeOnly || result.postcode?.startsWith(`${query} `),
  );
  return results.slice(0, LIMIT).flatMap(({ postcode, longitude, latitude, admin_district }) => {
    // A few postcodes (PO boxes, new streets) have no location yet; they cannot be routed.
    if (!postcode || typeof longitude !== "number" || typeof latitude !== "number") return [];
    const label = admin_district ? `${postcode}, ${admin_district}` : postcode;
    return [{ id: `pc:${postcode}`, label, longitude, latitude }];
  });
}

type PlaceResult = {
  code?: string;
  name_1?: string;
  local_type?: string;
  district_borough?: string | null;
  county_unitary?: string | null;
  region?: string | null;
  longitude?: number;
  latitude?: number;
};

/*
 * Places someone lives in or travels to, biggest first; Open Names also lists hills, woods and
 * such, which are left out.
 */
const SETTLEMENT_RANK: Record<string, number> = {
  City: 0,
  Town: 1,
  "Suburban Area": 2,
  Village: 3,
  "Other Settlement": 4,
  Hamlet: 5,
};

/** Rough distance, enough to put the nearer of two same-named places first. */
function degreesFrom(near: { longitude: number; latitude: number }, place: PlaceResult) {
  const dx = ((place.longitude ?? 0) - near.longitude) * Math.cos((near.latitude * Math.PI) / 180);
  const dy = (place.latitude ?? 0) - near.latitude;
  return Math.hypot(dx, dy);
}

/**
 * Cities, towns, villages and suburbs whose name starts with the text, best match first: the
 * exact name, then bigger places, then the nearer to `near`. "Bolt" gives "Bolton" (the town in
 * Greater Manchester) before the village of Bolton in Cumbria.
 */
export async function findTowns(
  text: string,
  near: { longitude: number; latitude: number },
): Promise<FoundPlace[]> {
  const query = text.trim().toLowerCase();
  const url = new URL(PLACES_URL);
  url.searchParams.set("q", text.trim());
  url.searchParams.set("limit", "100");
  const data = await getJson<{ result?: PlaceResult[] | null }>(url, "places");

  const settlements = (data?.result || []).filter(
    (place) =>
      place.code &&
      place.name_1 &&
      place.local_type! in SETTLEMENT_RANK &&
      typeof place.longitude === "number" &&
      typeof place.latitude === "number",
  );
  const score = (place: PlaceResult) => [
    place.name_1!.toLowerCase() === query ? 0 : 1,
    SETTLEMENT_RANK[place.local_type!],
    degreesFrom(near, place),
  ];
  settlements.sort((a, b) => {
    const [x, y] = [score(a), score(b)];
    return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
  });

  return settlements.slice(0, LIMIT).map((place) => {
    const name = place.name_1!;
    const area = place.district_borough || place.county_unitary || place.region;
    const label = area && area !== name ? `${name}, ${area}` : name;
    return {
      id: `os:${place.code}`,
      label,
      longitude: place.longitude!,
      latitude: place.latitude!,
    };
  });
}
