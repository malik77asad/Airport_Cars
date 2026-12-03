export type VehicleId = "saloon" | "estate" | "executive" | "minibus";

export type VehicleRate = {
  fixed: number;
  perMile: number;
  passengers: number;
  bags: number;
  name: string;
  image: string;
};

export const RATES: Record<VehicleId, VehicleRate> = {
  saloon: {
    fixed: 35,
    perMile: 1.8,
    passengers: 4,
    bags: 2,
    name: "Saloon",
    image: "/vehicles/saloon-genesis-example.jpg",
  },
  estate: {
    fixed: 40,
    perMile: 1.9,
    passengers: 4,
    bags: 4,
    name: "Estate",
    image: "/vehicles/estate-example.jpg",
  },
  executive: {
    fixed: 50,
    perMile: 2.1,
    passengers: 3,
    bags: 3,
    name: "Executive",
    image: "/vehicles/executive-example.jpg",
  },
  minibus: {
    fixed: 60,
    perMile: 2.5,
    passengers: 8,
    bags: 8,
    name: "Minibus",
    image: "/vehicles/mpv-example.jpg",
  },
};

export const FIXED_MILES = 10;
export const ROUND_MILES_UP = true;
export const VEHICLE_IDS = ["saloon", "estate", "executive", "minibus"] as const;

export function roundRouteMiles(miles: number): number {
  if (!Number.isFinite(miles) || miles < 0) {
    throw new Error("Distance must be a valid positive number");
  }
  return ROUND_MILES_UP ? Math.ceil(miles) : miles;
}

export function getFare(vehicle: VehicleId, miles: number): number {
  if (!RATES[vehicle]) throw new Error(`Unknown vehicle: ${vehicle}`);
  if (!Number.isFinite(miles) || miles < 0) {
    throw new Error("Distance must be a valid positive number");
  }

  const rate = RATES[vehicle];
  const fare =
    miles <= FIXED_MILES ? rate.fixed : rate.fixed + (miles - FIXED_MILES) * rate.perMile;
  return Math.round((fare + Number.EPSILON) * 100) / 100;
}

export function formatPrice(price: number): string {
  const rounded = Math.round((price + Number.EPSILON) * 100) / 100;
  return Number.isInteger(rounded) ? `£${rounded.toFixed(0)}` : `£${rounded.toFixed(2)}`;
}
