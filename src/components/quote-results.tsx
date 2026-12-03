import { ArrowRight, Check, Phone } from "lucide-react";

import { WhatsAppIcon } from "@/components/cta-buttons";
import { VehiclePhoto } from "@/components/vehicle-photo";
import { contactLinks, siteConfig } from "@/config/site";
import { formatQuoteRoute, UNSURE_TERMINAL } from "@/lib/booking-search";
import { formatBookingDateTimeForDisplay } from "@/lib/booking-time";
import { formatPrice, type VehicleId } from "@/lib/pricing";
import { cn } from "@/lib/utils";

export type QuoteFare = {
  vehicle: VehicleId;
  name: string;
  passengers: number;
  bags: number;
  price: number;
};

export type QuoteResult = {
  direction: "to-airport" | "from-airport";
  address: string;
  terminal: string;
  dateTime?: string;
  passengers: number;
  origin: string;
  destination: string;
  miles: number;
  durationSeconds?: number;
  fares: QuoteFare[];
};

/*
 * The quote flow is a stack of cards that grows downward: the form, then the route strip, then the
 * cars, with the booking block opening under the chosen car. They share this look: a flat panel
 * with a hairline edge.
 */
export const quoteCardClass = "rounded-lg border bg-card p-4 sm:p-6";

/** The WhatsApp message for booking the chosen car, with the whole quote filled in. */
function buildQuoteWhatsAppUrl(quote: QuoteResult, fare: QuoteFare) {
  const toAirport = quote.direction === "to-airport";
  const terminalText = quote.terminal === UNSURE_TERMINAL ? "Not sure" : quote.terminal;
  const text = [
    `Hello ${siteConfig.name}, I would like to book this quote.`,
    `Route: ${formatQuoteRoute(quote.direction, quote.address, quote.terminal)}`,
    `Direction: ${toAirport ? "To the airport" : "From the airport"}`,
    `${toAirport ? "Pickup address" : "Drop-off address"}: ${quote.address}`,
    `Terminal: ${terminalText}`,
    `Date and time: ${quote.dateTime ? formatBookingDateTimeForDisplay(quote.dateTime) : "To be confirmed"}`,
    `Passengers: ${quote.passengers}`,
    `Distance: ${quote.miles} miles`,
    `Vehicle: ${fare.name}`,
    `Quoted price: ${formatPrice(fare.price)}`,
  ].join("\n");
  return `https://wa.me/${siteConfig.contact.whatsapp}?text=${encodeURIComponent(text)}`;
}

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
 * The town or area from an address label, for the route strip: "14 Wellington Road South,
 * Stockport SK1 3UA" gives "Stockport". Falls back to the whole label.
 */
function shortPlace(address: string) {
  const parts = address
    .split(",")
    .map((part) => part.replace(UK_POSTCODE, "").trim())
    .filter((part) => part && !BROAD_PARTS.test(part));
  return parts.at(-1) || address;
}

/** Step 2: the route as one compact strip, "Stockport → Manchester Airport (T2)", then distance. */
export function RouteSummary({ quote }: { quote: QuoteResult }) {
  const airport = `${siteConfig.airport.name} (${
    quote.terminal === UNSURE_TERMINAL ? "terminal TBC" : quote.terminal.replace("Terminal ", "T")
  })`;
  const place = shortPlace(quote.address);
  const [from, to] = quote.direction === "to-airport" ? [place, airport] : [airport, place];
  const minutes = quote.durationSeconds
    ? Math.max(1, Math.round(quote.durationSeconds / 60))
    : undefined;
  const facts = [
    `${quote.miles} miles`,
    minutes !== undefined && `about ${minutes} min`,
    quote.dateTime && formatBookingDateTimeForDisplay(quote.dateTime),
  ].filter(Boolean);

  return (
    <section
      aria-label="Your route"
      className="rise-in rounded-lg border bg-card px-4 py-2 sm:px-5"
    >
      <p className="sr-only">{formatQuoteRoute(quote.direction, quote.address, quote.terminal)}.</p>
      <p aria-hidden className="flex min-w-0 items-center gap-1.5 leading-snug font-extrabold">
        <span className="truncate font-heading">{from}</span>
        <ArrowRight className="size-4 shrink-0" />
        <span className="truncate font-heading">{to}</span>
      </p>
      <p className="text-sm text-muted-foreground tabular-nums">{facts.join(" · ")}</p>
    </section>
  );
}

type VehicleListProps = {
  quote: QuoteResult;
  idBase: string;
  selectedVehicle?: VehicleId;
  onSelect: (vehicle: VehicleId) => void;
};

/**
 * Step 3: every car with its price, one compact row each. Cars with too few seats for the group
 * stay listed but disabled, after the ones that fit; the sort is stable, so the fleet order holds
 * within each group. Step 4, the booking block, opens directly under the chosen row.
 */
export function VehicleList({ quote, idBase, selectedVehicle, onSelect }: VehicleListProps) {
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
        <h3 id={`${idBase}-cars`} className="font-heading text-lg font-extrabold">
          Choose a car
        </h3>
        <p className="text-sm text-muted-foreground">For {people}</p>
      </div>
      {/*
       * A plain list: hairlines between the rows, no box around each. Only the chosen row gets an
       * outline (thin, in the accent) and a check; the hairlines either side of it step aside so
       * the outline is the only line there.
       */}
      <div role="group" aria-labelledby={`${idBase}-cars`} className="mt-2">
        {fares.map((fare) => {
          const disabled = fare.passengers < quote.passengers;
          const selected = fare.vehicle === selectedVehicle;
          return (
            <div
              key={fare.vehicle}
              className="grid border-t border-border first:border-t-0 has-checked:border-t-transparent [&:has(:checked)+*]:border-t-transparent"
            >
              <label
                className={cn(
                  "group flex min-h-18 items-center gap-3 rounded-md border border-transparent py-2 pr-3 pl-2 transition-colors duration-150 motion-reduce:transition-none",
                  disabled
                    ? "cursor-not-allowed"
                    : "cursor-pointer has-checked:rounded-b-none has-checked:border-primary has-focus-visible:ring-2 has-focus-visible:ring-ring can-hover:hover:not-has-checked:bg-subtle",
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
                {/*
                 * The car's name is the text beside it, so the photo is not read out twice. All four
                 * photos share this one box (see VehiclePhoto), so they stay on one ground line.
                 */}
                <span aria-hidden className="w-16 shrink-0 sm:w-20">
                  <VehiclePhoto
                    vehicle={fare.vehicle}
                    sizes="(min-width: 640px) 80px, 64px"
                    className={cn(disabled && "opacity-40 grayscale")}
                  />
                </span>
                {/* A disabled row fades its photo only; the text keeps full AA contrast. */}
                <span className="min-w-0 flex-1 leading-5">
                  <span className="block font-heading font-extrabold">{fare.name}</span>
                  <span className="block text-sm text-muted-foreground">
                    {disabled
                      ? `Seats ${fare.passengers}, you need ${quote.passengers}`
                      : `${fare.passengers} seats · ${fare.bags} bags`}
                  </span>
                </span>
                {!disabled && (
                  <span className="min-w-[4ch] text-right font-heading font-bold tabular-nums">
                    {formatPrice(fare.price)}
                  </span>
                )}
              </label>
              {selected && selectedFare && (
                <BookingActions
                  key={fare.vehicle}
                  quote={quote}
                  fare={selectedFare}
                  idBase={idBase}
                />
              )}
            </div>
          );
        })}
      </div>
      {!selectedFare && (
        <p className="mt-3 text-sm text-muted-foreground">
          Choose a car to book it on WhatsApp or by phone.
        </p>
      )}
      <p className="mt-3 text-sm text-muted-foreground">
        Fare quoted before you book. Prices are fixed one-way fares; tolls, waiting time and child
        seats are confirmed on booking.
      </p>
    </section>
  );
}

/**
 * Step 4: hangs under the chosen car's row, joined to its outline: a one-line recap and the two
 * ways to book.
 */
function BookingActions({
  quote,
  fare,
  idBase,
}: {
  quote: QuoteResult;
  fare: QuoteFare;
  idBase: string;
}) {
  const people = `${quote.passengers} ${quote.passengers === 1 ? "passenger" : "passengers"}`;

  return (
    <div
      role="group"
      aria-labelledby={`${idBase}-book`}
      className="rise-in rounded-b-md border-x border-b border-primary bg-subtle p-3 sm:p-4"
    >
      <p id={`${idBase}-book`} className="text-sm font-semibold">
        Book the {fare.name} for {formatPrice(fare.price)}, {people}
      </p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2 sm:gap-3">
        <a
          href={buildQuoteWhatsAppUrl(quote, fare)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-12 press items-center justify-center gap-2.5 rounded-md bg-whatsapp px-5 font-bold text-whatsapp-foreground transition-[background-color,scale] duration-200 hover:bg-[color-mix(in_oklab,var(--whatsapp),black_8%)] motion-reduce:transition-none"
        >
          <WhatsAppIcon />
          <span>
            Book on WhatsApp
            <span className="sr-only"> (opens WhatsApp with this quote filled in)</span>
          </span>
        </a>
        <a
          href={contactLinks.phone}
          className="flex h-12 press items-center justify-center gap-2.5 rounded-md border border-foreground/30 bg-background px-5 font-bold text-foreground transition-[background-color,scale] duration-200 hover:bg-muted motion-reduce:transition-none"
        >
          <Phone aria-hidden className="size-5" />
          <span>
            Call to book
            <span className="sr-only"> on {siteConfig.contact.phone.display}</span>
          </span>
        </a>
      </div>
    </div>
  );
}
