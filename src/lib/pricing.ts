/*
 * The client's tariff. Every class has a minimum fare that covers the first 10 miles; from the
 * 11th mile on, each mile adds that class's per-mile rate. Route miles are rounded up to the next
 * whole mile. Example: a Saloon for 36 miles is £35 + 26 × £1.80 = £81.80.
 *
 * Each class lists the cars the customer may get in it (the first is shown first). The customer
 * can say which they prefer when booking; the price is the class price whichever car comes.
 */
export type VehicleId = "saloon" | "estate" | "executive" | "minibus";

export type VehicleRate = {
  readonly name: string;
  readonly fixed: number;
  readonly perMile: number;
  readonly passengers: number;
  readonly bags: number;
  /** Cars in this class, shown to customers and in booking messages, e.g. "Toyota Prius". */
  readonly models: readonly string[];
};

export const FIXED_MILES = 10;
export const VEHICLE_IDS = ["saloon", "estate", "executive", "minibus"] as const;

export const RATES: Record<VehicleId, VehicleRate> = {
  saloon: {
    name: "Saloon",
    fixed: 35,
    perMile: 1.8,
    passengers: 4,
    bags: 2,
    models: ["Toyota Prius", "Toyota Corolla"],
  },
  estate: {
    name: "Estate",
    fixed: 40,
    perMile: 1.9,
    passengers: 4,
    bags: 4,
    models: ["Skoda Octavia Estate", "Toyota Corolla Touring Sports"],
  },
  executive: {
    name: "Executive",
    fixed: 50,
    perMile: 2.1,
    passengers: 3,
    bags: 3,
    models: ["Mercedes-Benz E-Class", "BMW 5 Series"],
  },
  minibus: {
    name: "Minibus",
    fixed: 60,
    perMile: 2.5,
    passengers: 8,
    bags: 8,
    models: ["Mercedes-Benz Vito", "Ford Tourneo Custom"],
  },
};

export function isVehicleId(value: unknown): value is VehicleId {
  return typeof value === "string" && (VEHICLE_IDS as readonly string[]).includes(value);
}

/** "Toyota Prius or Toyota Corolla" */
export function modelList(vehicle: VehicleId) {
  const names = RATES[vehicle].models;
  return names.length > 1 ? `${names.slice(0, -1).join(", ")} or ${names.at(-1)}` : names[0];
}

export function roundRouteMiles(miles: number): number {
  if (!Number.isFinite(miles) || miles < 0) {
    throw new Error("Distance must be a valid positive number");
  }
  return Math.ceil(miles);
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

/** The price in pence, as card payments are charged. */
export function toPence(price: number) {
  return Math.round(price * 100);
}
