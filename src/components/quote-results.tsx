import type { ReactNode } from "react";
import { ArrowRight, Check } from "lucide-react";

import { VehiclePhoto } from "@/components/vehicle-photo";
import { formatPrice, FIXED_MILES, modelList, type VehicleId } from "@/lib/pricing";
import { cn } from "@/lib/utils";

export type QuoteFare = {
  vehicle: VehicleId;
  name: string;
  passengers: number;
  bags: number;
  price: number;
};

export type QuoteResult = {
  pickup: string;
  dropoff: string;
  passengers: number;
  miles: number;
  durationSeconds?: number;
  fares: QuoteFare[];
  /** Signed by /api/quote; the booking is priced again from it on the server. */
  quoteToken: string;
};

/*
 * The quote flow is a stack of cards that grows downward: the form, then the route strip, then the
 * cars, with the booking form opening under the chosen car. They share this look: a flat panel
 * with a hairline edge.
 */
export const quoteCardClass = "rounded-lg border bg-card p-4.5 sm:p-7";

/** Holds the place of the route strip and the cars while the fare is worked out. */
export function RouteSummaryLoading() {
  return (
    <div role="status" className={cn(quoteCardClass, "rise-in")}>
      <p className="text-sm font-semibold">Working out your route and prices…</p>
      <div aria-hidden className="mt-4 grid gap-2.5">
        <div className="h-4 w-3/4 rounded-sm bg-muted motion-safe:animate-pulse" />
        <div className="h-4 w-1/2 rounded-sm bg-muted motion-safe:animate-pulse" />
      </div>
    </div>
  );
}

const UK_POSTCODE = /\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b/gi;
const BROAD_PARTS =
  /^(united kingdom|uk|great britain|england|scotland|wales|northern ireland|greater .+)$/i;

/**
 * A short name for a place in the route strip: "Manchester Airport (MAN), Manchester M90 1QX, UK"
 * gives "Manchester Airport (MAN)"; "14 Wellington Road South, Stockport SK1 3UA" gives
 * "14 Wellington Road South, Stockport". Falls back to the whole label.
 */
export function shortPlace(label: string) {
  const parts = label
    .split(",")
    .map((part) => part.replace(UK_POSTCODE, "").trim())
    .filter((part) => part && !BROAD_PARTS.test(part));
  if (parts.length === 0) return label;
  if (/airport/i.test(parts[0])) return parts[0];
  return parts.slice(0, 2).join(", ");
}

/** Step 2: the route as one compact strip, "Stockport → Manchester Airport", then distance. */
export function RouteSummary({ quote }: { quote: QuoteResult }) {
  const minutes = quote.durationSeconds
    ? Math.max(1, Math.round(quote.durationSeconds / 60))
    : undefined;
  const facts = [`${quote.miles} miles`, minutes !== undefined && `about ${minutes} min by road`]
    .filter(Boolean)
    .join(" · ");

  return (
    <section
      aria-label="Your route"
      className="rise-in rounded-lg bg-night px-5 py-4 on-dark sm:px-7 sm:py-5"
    >
      <p className="sr-only">
        From {quote.pickup} to {quote.dropoff}.
      </p>
      <p aria-hidden className="flex min-w-0 items-center gap-2.5 text-lg leading-snug sm:text-xl">
        <span className="min-w-0 truncate font-heading">{shortPlace(quote.pickup)}</span>
        <ArrowRight strokeWidth={1.5} className="size-5 shrink-0 text-accent" />
        <span className="min-w-0 truncate font-heading">{shortPlace(quote.dropoff)}</span>
      </p>
      <p className="mt-1 text-sm text-muted-foreground tabular-nums">{facts}</p>
    </section>
  );
}

type VehicleListProps = {
  quote: QuoteResult;
  idBase: string;
  selectedVehicle?: VehicleId;
  onSelect: (vehicle: VehicleId) => void;
  /** Step 4: the booking form, shown under the chosen car. */
  renderBooking: (fare: QuoteFare) => ReactNode;
};

/**
 * Step 3: every car with its price, one compact row each. Cars with too few seats for the group
 * stay listed but disabled, after the ones that fit; the sort is stable, so the fleet order holds
 * within each group.
 */
export function VehicleList({
  quote,
  idBase,
  selectedVehicle,
  onSelect,
  renderBooking,
}: VehicleListProps) {
  const fares = [...quote.fares].sort(
    (a, b) => Number(a.passengers < quote.passengers) - Number(b.passengers < quote.passengers),
  );
  const people = `${quote.passengers} ${quote.passengers === 1 ? "passenger" : "passengers"}`;
  const selectedFare = fares.find((fare) => fare.vehicle === selectedVehicle);

  return (
    <section
      aria-labelledby={`${idBase}-cars`}
      className={cn(quoteCardClass, "rise-in [animation-delay:90ms]")}
    >
      <div className="flex items-baseline justify-between gap-4">
        <h3 id={`${idBase}-cars`} className="font-heading text-2xl">
          Choose your car
        </h3>
        <p className="text-sm text-muted-foreground">For {people}</p>
      </div>
      <div role="radiogroup" aria-labelledby={`${idBase}-cars`} className="mt-4">
        {fares.map((fare) => {
          const disabled = fare.passengers < quote.passengers;
          const selected = fare.vehicle === selectedVehicle;
          return (
            <div
              key={fare.vehicle}
              className="grid grid-cols-1 border-t border-border first:border-t-0 has-checked:border-t-transparent [&:has(:checked)+*]:border-t-transparent"
            >
              <label
                className={cn(
                  "group flex min-h-24 items-center gap-3 rounded-md border border-transparent py-3 pr-3.5 pl-2.5 transition-colors duration-200 motion-reduce:transition-none sm:gap-5 sm:pr-5 sm:pl-4",
                  disabled
                    ? "cursor-not-allowed"
                    : "cursor-pointer has-checked:rounded-b-none has-checked:border-primary has-checked:bg-subtle/60 has-focus-visible:ring-2 has-focus-visible:ring-ring can-hover:hover:not-has-checked:bg-subtle/60",
                )}
              >
                <input
                  type="radio"
                  name={`${idBase}-vehicle`}
                  value={fare.vehicle}
                  checked={selected}
                  disabled={disabled}
                  onChange={() => onSelect(fare.vehicle)}
                  className="sr-only"
                />
                <span
                  aria-hidden
                  className={cn(
                    "grid size-5 shrink-0 place-items-center rounded-full border-[1.5px] transition-colors duration-150 motion-reduce:transition-none",
                    disabled
                      ? "border-border"
                      : "border-input group-has-checked:border-primary group-has-checked:bg-primary",
                  )}
                >
                  <Check
                    strokeWidth={3.5}
                    className="size-3 text-primary-foreground opacity-0 group-has-checked:opacity-100"
                  />
                </span>
                <span aria-hidden className="w-20 shrink-0 sm:w-36">
                  <VehiclePhoto
                    vehicle={fare.vehicle}
                    decorative
                    sizes="(min-width: 640px) 144px, 80px"
                    className={cn(disabled && "opacity-40 grayscale")}
                  />
                </span>
                {/* The price shares the name's line, so the cars and seats get the full width. */}
                <span className="min-w-0 flex-1 leading-5">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="font-heading text-xl leading-tight">{fare.name}</span>
                    {!disabled && (
                      <span className="font-heading text-2xl leading-tight">
                        {formatPrice(fare.price)}
                      </span>
                    )}
                  </span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">
                    {modelList(fare.vehicle)} or similar
                  </span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">
                    {disabled
                      ? `Seats ${fare.passengers}, you need ${quote.passengers}`
                      : `${fare.passengers} seats · ${fare.bags} bags`}
                  </span>
                </span>
              </label>
              {selected && selectedFare && (
                <div className="rise-in rounded-b-md border-x border-b border-primary bg-subtle/60 p-3.5 sm:p-6">
                  {renderBooking(selectedFare)}
                </div>
              )}
            </div>
          );
        })}
      </div>
      {!selectedFare && (
        <p className="mt-3 text-sm text-muted-foreground">Choose a car to book it here.</p>
      )}
      <p className="mt-3 text-sm text-muted-foreground">
        Prices cover the first {FIXED_MILES} miles, then each extra mile. Waiting time, extra stops
        or a change of route can change the fare.
      </p>
    </section>
  );
}
