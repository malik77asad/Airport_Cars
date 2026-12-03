"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import {
  ArrowUpDown,
  Briefcase,
  Check,
  CircleAlert,
  MapPin,
  Phone,
  Plane,
  PlaneLanding,
  PlaneTakeoff,
  Users,
} from "lucide-react";

import {
  CallButton,
  CtaChip,
  WhatsAppButton,
  WhatsAppIcon,
  ctaClassName,
} from "@/components/cta-buttons";
import { ButtonArrow } from "@/components/ui/button";
import { contactLinks, siteConfig } from "@/config/site";
import {
  bookingDateTimeSchema,
  formatBookingDateTime,
  formatQuoteRoute,
  UNSURE_TERMINAL,
} from "@/lib/booking-search";
import { buildBookingDateTime, formatBookingDateTimeForDisplay } from "@/lib/booking-time";
import { formatPrice, type VehicleId } from "@/lib/pricing";
import { cn } from "@/lib/utils";

type PlaceSuggestion = {
  id: string;
  label: string;
  coordinates: { longitude: number; latitude: number };
};

type QuoteFare = {
  vehicle: VehicleId;
  name: string;
  passengers: number;
  bags: number;
  image: string;
  price: number;
};

type QuoteResult = {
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
 * Every text field and select in the form shares one look: a 52px field with a hairline border
 * that darkens on hover and turns blue with a soft ring on focus. withIcon leaves room for a
 * leading icon.
 */
const fieldClass =
  "min-h-13 w-full min-w-0 rounded-md border border-input bg-background px-3 text-base transition-[border-color,box-shadow] duration-200 outline-hidden can-hover:hover:border-foreground/50 focus:border-primary focus:ring-4 focus:ring-primary/15 motion-reduce:transition-none [&>option]:text-foreground";
const withIcon = "pl-11";
const labelClass = "mb-2 block text-sm font-semibold";

function FieldIcon({ icon: Icon }: { icon: typeof MapPin }) {
  return (
    <Icon
      aria-hidden
      className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted-foreground"
    />
  );
}

export function BookingCard({ showOrsAttribution }: { showOrsAttribution: boolean }) {
  const id = useId();
  const [direction, setDirection] = useState<"to-airport" | "from-airport">("to-airport");
  const [address, setAddress] = useState("");
  const [selectedPlace, setSelectedPlace] = useState<PlaceSuggestion>();
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [suggestionError, setSuggestionError] = useState("");
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const [suggestionPlacement, setSuggestionPlacement] = useState<{
    side: "above" | "below";
    maxHeight: number;
  }>({ side: "below", maxHeight: 240 });
  const addressInputRef = useRef<HTMLInputElement>(null);
  const selectedContactRef = useRef<HTMLDivElement>(null);
  const [terminal, setTerminal] = useState("");
  const [pickupDate, setPickupDate] = useState("");
  const [pickupHour, setPickupHour] = useState("");
  const [pickupMinute, setPickupMinute] = useState("");
  const [pickupPeriod, setPickupPeriod] = useState("");
  const [passengers, setPassengers] = useState("1");
  const [minDate, setMinDate] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [quote, setQuote] = useState<QuoteResult>();
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleId>();

  useEffect(() => {
    setMinDate(formatBookingDateTime(new Date()).slice(0, 10));
  }, []);

  useEffect(() => {
    if (!selectedVehicle) return;
    const contactBlock = selectedContactRef.current;
    if (!contactBlock) return;

    const headerHeight = document.querySelector("header")?.getBoundingClientRect().height ?? 0;
    const top = window.scrollY + contactBlock.getBoundingClientRect().top - headerHeight - 8;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? "auto" : "smooth" });
  }, [selectedVehicle]);

  useEffect(() => {
    const query = address.trim();
    if (selectedPlace || query.length < 3) {
      setSuggestions([]);
      setSuggestionsOpen(false);
      setSuggestionsLoading(false);
      return;
    }

    const controller = new AbortController();
    setSuggestionsLoading(true);
    const timer = window.setTimeout(async () => {
      setSuggestionError("");
      try {
        const response = await fetch(`/api/places?q=${encodeURIComponent(query)}`, {
          signal: controller.signal,
        });
        const data = (await response.json()) as {
          suggestions?: PlaceSuggestion[];
          error?: string;
        };
        if (!response.ok)
          throw new Error(data.error || "Address search is temporarily unavailable.");
        setSuggestions(data.suggestions || []);
        setSuggestionsOpen(true);
        setActiveSuggestion(-1);
      } catch (requestError) {
        if (controller.signal.aborted) return;
        setSuggestions([]);
        setSuggestionsOpen(false);
        setSuggestionError(
          requestError instanceof Error
            ? requestError.message
            : "Address search is temporarily unavailable.",
        );
      } finally {
        if (!controller.signal.aborted) setSuggestionsLoading(false);
      }
    }, 300);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [address, selectedPlace]);

  useEffect(() => {
    if (!suggestionsOpen || suggestions.length === 0) return;
    const input = addressInputRef.current;
    if (!input) return;

    const updatePlacement = () => {
      const rect = input.getBoundingClientRect();
      const viewport = window.visualViewport;
      const viewportTop = viewport?.offsetTop ?? 0;
      const viewportBottom = viewportTop + (viewport?.height ?? window.innerHeight);
      const spaceAbove = Math.max(0, rect.top - viewportTop - 8);
      const spaceBelow = Math.max(0, viewportBottom - rect.bottom - 8);
      const side = spaceBelow < Math.min(180, spaceAbove) ? "above" : "below";
      const maxHeight = Math.max(
        48,
        Math.min(240, Math.floor(side === "above" ? spaceAbove : spaceBelow)),
      );

      setSuggestionPlacement((current) =>
        current.side === side && current.maxHeight === maxHeight ? current : { side, maxHeight },
      );
    };

    updatePlacement();
    window.addEventListener("resize", updatePlacement);
    window.addEventListener("scroll", updatePlacement, { passive: true });
    window.visualViewport?.addEventListener("resize", updatePlacement);
    window.visualViewport?.addEventListener("scroll", updatePlacement);

    return () => {
      window.removeEventListener("resize", updatePlacement);
      window.removeEventListener("scroll", updatePlacement);
      window.visualViewport?.removeEventListener("resize", updatePlacement);
      window.visualViewport?.removeEventListener("scroll", updatePlacement);
    };
  }, [suggestionsOpen, suggestions.length]);

  function choosePlace(place: PlaceSuggestion) {
    setAddress(place.label);
    setSelectedPlace(place);
    setSuggestions([]);
    setSuggestionsOpen(false);
    setSuggestionError("");
    setActiveSuggestion(-1);
  }

  function clearQuote() {
    setQuote(undefined);
    setSelectedVehicle(undefined);
    setError("");
  }

  function changeDirection(nextDirection: "to-airport" | "from-airport") {
    if (nextDirection === direction) return;
    setDirection(nextDirection);
    clearQuote();
  }

  function handleAddressKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" && suggestions.length > 0) {
      event.preventDefault();
      setSuggestionsOpen(true);
      setActiveSuggestion((current) => (current + 1) % suggestions.length);
    } else if (event.key === "ArrowUp" && suggestions.length > 0) {
      event.preventDefault();
      setSuggestionsOpen(true);
      setActiveSuggestion((current) => (current <= 0 ? suggestions.length - 1 : current - 1));
    } else if (event.key === "Enter" && suggestionsOpen && activeSuggestion >= 0) {
      event.preventDefault();
      choosePlace(suggestions[activeSuggestion]);
    } else if (event.key === "Escape") {
      setSuggestionsOpen(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setQuote(undefined);

    const bookingTime = buildBookingDateTime({
      date: pickupDate,
      hour: pickupHour,
      minute: pickupMinute,
      period: pickupPeriod,
    });
    if (bookingTime.error) {
      setError(bookingTime.error);
      return;
    }
    const dateTime = bookingTime.dateTime;
    const timeValidation = bookingDateTimeSchema.safeParse(dateTime);
    if (!timeValidation.success) {
      setError(timeValidation.error.issues[0]?.message || "Enter a valid date and time");
      return;
    }

    const passengerCount = Number(passengers);
    if (!address.trim() || !selectedPlace || !terminal) {
      setError("Choose an address from the suggestions and select the airport terminal.");
      return;
    }
    if (!Number.isInteger(passengerCount) || passengerCount < 1 || passengerCount > 8) {
      if (passengerCount > 8) setError("Call us for a larger vehicle");
      else setError("Please choose a valid passenger count.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          direction,
          address: address.trim(),
          coordinates: selectedPlace.coordinates,
          terminal,
          ...(dateTime ? { dateTime } : {}),
          passengers: passengerCount,
        }),
      });
      const data = (await response.json()) as QuoteResult & { error?: string; fallback?: string };
      if (!response.ok) {
        setError(
          `${data.error || "We could not calculate this fare."}${data.fallback ? ` ${data.fallback}.` : ""}`,
        );
        return;
      }
      setQuote(data);
      setSelectedVehicle(undefined);
    } catch {
      setError("We could not calculate this fare. Call or WhatsApp us for a quote.");
    } finally {
      setLoading(false);
    }
  }

  const passengerCount = Number(passengers);
  const hasDateTime = Boolean(pickupDate || pickupHour || pickupMinute || pickupPeriod);
  const noAddressSuggestions =
    suggestionsOpen &&
    !suggestionsLoading &&
    suggestions.length === 0 &&
    address.trim().length >= 3 &&
    !suggestionError;
  // Cars that fit the group first; sort is stable, so the fleet order holds within each group.
  const fares = quote
    ? [...quote.fares].sort(
        (a, b) => Number(a.passengers < quote.passengers) - Number(b.passengers < quote.passengers),
      )
    : [];
  const selectedFare = quote?.fares.find((fare) => fare.vehicle === selectedVehicle);
  const durationText = quote?.durationSeconds
    ? `About ${Math.max(1, Math.round(quote.durationSeconds / 60))} min drive`
    : undefined;
  const dateTimeLabel =
    direction === "from-airport"
      ? "Flight landing / pickup date and time (optional)"
      : "Pickup date and time (optional)";

  function renderJourneyField(position: "from" | "to") {
    const fieldLabel = position === "from" ? "From" : "To";
    const addressPosition = direction === "to-airport" ? "from" : "to";
    const fieldId = `${id}-${position}`;

    return (
      <div role="group" aria-labelledby={`${fieldId}-label`} className="min-w-0">
        <p id={`${fieldId}-label`} className="mb-2 flex items-baseline gap-2 text-sm font-semibold">
          {fieldLabel}
          {position !== addressPosition && (
            <span className="truncate font-normal text-muted-foreground">
              {siteConfig.airport.name}, M90 1QX
            </span>
          )}
        </p>
        {position === addressPosition ? (
          <div className="relative">
            <FieldIcon icon={MapPin} />
            <input
              id={`${fieldId}-address`}
              ref={addressInputRef}
              role="combobox"
              aria-label={`${fieldLabel} address`}
              aria-autocomplete="list"
              aria-expanded={suggestionsOpen && suggestions.length > 0}
              aria-controls={`${id}-places-list`}
              aria-activedescendant={
                activeSuggestion >= 0 ? `${id}-place-${activeSuggestion}` : undefined
              }
              value={address}
              onChange={(event) => {
                setAddress(event.target.value);
                setSelectedPlace(undefined);
                setSuggestionsOpen(true);
                setSuggestionError("");
                clearQuote();
              }}
              onKeyDown={handleAddressKeyDown}
              onFocus={() => {
                if (suggestions.length > 0) setSuggestionsOpen(true);
              }}
              autoComplete="street-address"
              maxLength={200}
              placeholder="Address or postcode"
              required
              className={cn(fieldClass, withIcon)}
            />
            {suggestionsOpen && suggestions.length > 0 && (
              <div
                id={`${id}-places-list`}
                role="listbox"
                aria-label="Address suggestions"
                className={cn(
                  "absolute inset-x-0 z-50 overflow-auto rounded-md border bg-background p-1 shadow-heavy",
                  suggestionPlacement.side === "above" ? "bottom-full mb-1" : "top-full mt-1",
                )}
                style={{ maxHeight: suggestionPlacement.maxHeight }}
              >
                {suggestions.map((place, index) => (
                  <button
                    type="button"
                    key={place.id}
                    id={`${id}-place-${index}`}
                    role="option"
                    aria-selected={activeSuggestion === index}
                    className={cn(
                      "flex min-h-11 w-full scroll-mt-[var(--header-height)] items-start gap-2.5 rounded px-3 py-2.5 text-left text-sm hover:bg-muted focus:bg-muted focus:outline-none",
                      activeSuggestion === index && "bg-muted",
                    )}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => choosePlace(place)}
                  >
                    <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    {place.label}
                  </button>
                ))}
              </div>
            )}
            <p className="sr-only" aria-live="polite">
              {suggestionsLoading
                ? "Searching addresses"
                : suggestionError ||
                  (suggestionsOpen && suggestions.length === 0 && address.trim().length >= 3
                    ? "No addresses found"
                    : "")}
            </p>
          </div>
        ) : (
          <div className="relative">
            <FieldIcon icon={Plane} />
            <select
              id={`${id}-terminal`}
              aria-label={`${fieldLabel} airport terminal`}
              value={terminal}
              onChange={(event) => {
                setTerminal(event.target.value);
                clearQuote();
              }}
              required
              className={cn(fieldClass, withIcon, !terminal && "text-muted-foreground")}
            >
              <option value="" disabled>
                Select terminal
              </option>
              {siteConfig.airport.terminals.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
              <option value={UNSURE_TERMINAL}>Not sure</option>
            </select>
          </div>
        )}
      </div>
    );
  }

  function whatsappUrl() {
    if (!quote || !selectedVehicle) return "#";
    const fare = quote.fares.find((item) => item.vehicle === selectedVehicle);
    if (!fare) return "#";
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

  return (
    <div className="rounded-lg bg-card p-4 shadow-float ring-1 ring-foreground/5 sm:p-6 lg:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="px-1 font-heading text-2xl font-extrabold tracking-tight">
          Get an instant fare
        </h2>
        <fieldset>
          <legend className="sr-only">Journey direction</legend>
          <div className="relative grid grid-cols-2 rounded-full bg-muted p-1 sm:w-80">
            <span
              aria-hidden
              className={cn(
                "pointer-events-none absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-background shadow-soft transition-transform duration-500",
                direction === "from-airport" && "translate-x-full",
              )}
            />
            {(
              [
                ["to-airport", "To the airport", PlaneTakeoff],
                ["from-airport", "From the airport", PlaneLanding],
              ] as const
            ).map(([value, label, Icon]) => (
              <label
                key={value}
                className="relative flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full text-sm font-semibold text-muted-foreground has-checked:text-foreground"
              >
                <input
                  type="radio"
                  name={`${id}-direction`}
                  value={value}
                  checked={direction === value}
                  onChange={() => changeDirection(value)}
                  disabled={loading}
                  className="sr-only"
                />
                <Icon aria-hidden className="size-4 max-[399px]:hidden" />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <form noValidate onSubmit={handleSubmit} className="mt-5 grid gap-4">
        <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-end sm:gap-3">
          {renderJourneyField("from")}
          <button
            type="button"
            aria-label="Swap journey direction"
            title="Swap journey direction"
            disabled={loading}
            onClick={() =>
              changeDirection(direction === "to-airport" ? "from-airport" : "to-airport")
            }
            className="group/swap mx-auto -mb-1 flex size-11 scroll-mt-[var(--header-height)] items-center justify-center rounded-full border bg-background text-foreground shadow-soft transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50 sm:mx-0 sm:mb-1"
          >
            <ArrowUpDown
              aria-hidden
              className={cn(
                "size-5 transition-transform duration-500 ease-out-quart motion-reduce:transition-none sm:rotate-90",
                direction === "from-airport" && "rotate-180 sm:-rotate-90",
              )}
            />
          </button>
          {renderJourneyField("to")}
        </div>

        {suggestionsLoading && (
          <p className="text-sm text-muted-foreground" role="status">
            Searching addresses…
          </p>
        )}
        <div className="grid gap-4 sm:grid-cols-2 sm:items-end xl:grid-cols-[minmax(0,1.8fr)_minmax(0,0.6fr)_auto]">
          <fieldset className="min-w-0 sm:col-span-2 xl:col-span-1">
            {/* Clear sits in the label row with negative margins, so it never makes the row taller. */}
            <legend className="mb-2 flex w-full items-center justify-between gap-2 text-sm font-semibold">
              <span className="min-w-0 flex-1">{dateTimeLabel}</span>
              {hasDateTime && (
                <button
                  type="button"
                  onClick={() => {
                    setPickupDate("");
                    setPickupHour("");
                    setPickupMinute("");
                    setPickupPeriod("");
                    clearQuote();
                  }}
                  className="-my-3 min-h-11 shrink-0 rounded-md px-2 text-sm font-semibold text-primary underline underline-offset-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  Clear
                </button>
              )}
            </legend>
            <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
              <input
                id={`${id}-date`}
                type="date"
                aria-label="Pickup date"
                min={minDate}
                value={pickupDate}
                onChange={(event) => {
                  setPickupDate(event.target.value);
                  clearQuote();
                }}
                className={cn(fieldClass, !pickupDate && "text-muted-foreground")}
              />
              <div className="grid min-w-0 grid-cols-3 gap-2">
                <select
                  aria-label="Pickup hour"
                  value={pickupHour}
                  onChange={(event) => {
                    setPickupHour(event.target.value);
                    clearQuote();
                  }}
                  className={cn(fieldClass, "px-2.5", !pickupHour && "text-muted-foreground")}
                >
                  <option value="" disabled>
                    HH
                  </option>
                  {Array.from({ length: 12 }, (_, index) => String(index + 1)).map((hour) => (
                    <option key={hour} value={hour}>
                      {hour}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Pickup minute"
                  value={pickupMinute}
                  onChange={(event) => {
                    setPickupMinute(event.target.value);
                    clearQuote();
                  }}
                  className={cn(fieldClass, "px-2.5", !pickupMinute && "text-muted-foreground")}
                >
                  <option value="" disabled>
                    MM
                  </option>
                  {["00", "15", "30", "45"].map((minute) => (
                    <option key={minute} value={minute}>
                      {minute}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="AM or PM"
                  value={pickupPeriod}
                  onChange={(event) => {
                    setPickupPeriod(event.target.value);
                    clearQuote();
                  }}
                  className={cn(fieldClass, "px-2.5", !pickupPeriod && "text-muted-foreground")}
                >
                  <option value="" disabled>
                    AM/PM
                  </option>
                  <option value="AM">AM</option>
                  <option value="PM">PM</option>
                </select>
              </div>
            </div>
          </fieldset>
          <div>
            <label htmlFor={`${id}-passengers`} className={labelClass}>
              Passengers
            </label>
            <div className="relative">
              <FieldIcon icon={Users} />
              <select
                id={`${id}-passengers`}
                value={passengers}
                onChange={(event) => {
                  setPassengers(event.target.value);
                  clearQuote();
                }}
                className={cn(fieldClass, withIcon)}
              >
                {Array.from({ length: 8 }, (_, index) => index + 1).map((count) => (
                  <option key={count} value={count}>
                    {count}
                  </option>
                ))}
                <option value="9">9 or more</option>
              </select>
            </div>
          </div>
          {passengerCount <= 8 && (
            <button
              type="submit"
              disabled={loading}
              className={cn(
                ctaClassName("call", "lg"),
                "h-13 min-h-13 w-full scroll-mt-[var(--header-height)] justify-center px-7 transition-none xl:w-auto can-hover:hover:translate-y-0",
              )}
            >
              {loading ? "Calculating..." : "Get instant fare"}
              <ButtonArrow />
            </button>
          )}
        </div>
      </form>

      {passengerCount > 8 && (
        <div role="status" aria-live="polite" className="mt-4 rounded-lg border bg-subtle p-5">
          <h3 className="font-heading text-xl font-extrabold">Call us for a larger vehicle</h3>
          <p className="mt-2 text-muted-foreground">
            Our instant quote is for up to 8 passengers. We can arrange a larger vehicle.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <CallButton />
            <WhatsAppButton />
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm font-medium text-destructive"
        >
          <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" /> <span>{error}</span>
        </div>
      )}
      {suggestionError && (
        <p role="status" className="mt-2 text-sm text-destructive">
          {suggestionError}
        </p>
      )}
      {noAddressSuggestions && (
        <p role="status" className="mt-2 text-sm text-muted-foreground">
          No matching UK address found. Check the spelling or try a postcode.
        </p>
      )}
      {(error || suggestionError || noAddressSuggestions) && (
        <div className="mt-3 flex flex-wrap gap-3">
          <CallButton />
          <WhatsAppButton />
        </div>
      )}

      {quote && (
        <section aria-live="polite" className="mt-5 border-t pt-5">
          <div className="rounded-lg bg-subtle p-4">
            <p className="text-sm font-semibold text-muted-foreground">Your route</p>
            <p className="mt-1 font-heading text-lg font-extrabold">
              {formatQuoteRoute(quote.direction, quote.address, quote.terminal)}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              {quote.miles} miles{durationText ? ` · ${durationText}` : ""}
            </p>
            {quote.dateTime && (
              <p className="mt-1 text-sm text-muted-foreground">
                Date and time: {formatBookingDateTimeForDisplay(quote.dateTime)}
              </p>
            )}
          </div>
          {/* Cars that fit the group come first. Phones get compact rows; from sm, picture cards. */}
          <div
            role="radiogroup"
            aria-label="Choose a car"
            className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
          >
            {fares.map((fare) => {
              const disabled = fare.passengers < quote.passengers;
              return (
                <label
                  key={fare.vehicle}
                  className={cn(
                    "group relative flex min-w-0 gap-3 rounded-lg border p-3 transition-[border-color,box-shadow] duration-200 motion-reduce:transition-none sm:block",
                    disabled
                      ? "bg-subtle"
                      : "cursor-pointer bg-card has-checked:border-primary has-checked:ring-2 has-checked:ring-primary has-focus-visible:ring-2 has-focus-visible:ring-ring can-hover:hover:border-foreground/40",
                  )}
                >
                  <input
                    type="radio"
                    name={`${id}-vehicle`}
                    checked={selectedVehicle === fare.vehicle}
                    disabled={disabled}
                    onChange={() => setSelectedVehicle(fare.vehicle)}
                    className="sr-only"
                  />
                  <span
                    aria-hidden
                    className="absolute top-2 right-2 z-10 hidden size-7 place-items-center rounded-full bg-primary text-primary-foreground shadow-soft group-has-checked:grid"
                  >
                    <Check className="size-4" strokeWidth={3} />
                  </span>
                  <div className="relative aspect-[3/2] w-28 shrink-0 self-start overflow-hidden rounded-md bg-muted sm:w-auto">
                    <Image
                      src={fare.image}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 112px"
                      className={cn("object-cover", disabled && "opacity-40 grayscale")}
                    />
                  </div>
                  <div className="min-w-0 flex-1 sm:mt-3">
                    <h3
                      className={cn(
                        "font-heading text-base font-extrabold sm:text-lg",
                        disabled && "text-muted-foreground",
                      )}
                    >
                      {fare.name}
                    </h3>
                    <dl className="mt-1 flex gap-3 text-sm text-muted-foreground sm:mt-2">
                      <div className="flex items-center gap-1">
                        <dt>
                          <Users aria-hidden className="size-4" />
                          <span className="sr-only">Seats</span>
                        </dt>
                        <dd>{fare.passengers}</dd>
                      </div>
                      <div className="flex items-center gap-1">
                        <dt>
                          <Briefcase aria-hidden className="size-4" />
                          <span className="sr-only">Bags</span>
                        </dt>
                        <dd>{fare.bags}</dd>
                      </div>
                    </dl>
                    {disabled ? (
                      <p className="mt-1 text-sm font-medium text-muted-foreground sm:mt-3">
                        Seats {fare.passengers}, you need {quote.passengers}
                      </p>
                    ) : (
                      <p className="mt-1 font-heading text-xl font-extrabold text-primary tabular-nums sm:mt-3 sm:text-2xl">
                        {formatPrice(fare.price)}
                      </p>
                    )}
                  </div>
                </label>
              );
            })}
          </div>

          {/* One booking panel for the chosen car, so the buttons are full size on every screen. */}
          {selectedFare ? (
            <div
              ref={selectedContactRef}
              role="group"
              aria-label={`${selectedFare.name} booking options`}
              className="mt-4 flex scroll-mt-[var(--header-height)] flex-col gap-4 rounded-lg bg-night p-4 on-dark sm:flex-row sm:items-center sm:justify-between sm:p-5"
            >
              <div>
                <p className="text-sm text-muted-foreground">Your car</p>
                <p className="font-heading text-xl font-extrabold">
                  {selectedFare.name}, {formatPrice(selectedFare.price)}
                  <span className="text-base font-semibold text-muted-foreground">
                    {" "}
                    · {quote.miles} miles
                  </span>
                </p>
              </div>
              <div className="grid gap-2 sm:flex sm:gap-3">
                <a
                  href={whatsappUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(ctaClassName("whatsapp", "md"), "justify-center")}
                >
                  <CtaChip tone="whatsapp" size="md">
                    <WhatsAppIcon />
                  </CtaChip>
                  <span>
                    Book on WhatsApp
                    <span className="sr-only"> with your route and fare filled in</span>
                  </span>
                </a>
                <a
                  href={contactLinks.phone}
                  className={cn(ctaClassName("call", "md"), "justify-center")}
                >
                  <CtaChip tone="call" size="md">
                    <Phone />
                  </CtaChip>
                  <span>
                    Call to book
                    <span className="sr-only"> on {siteConfig.contact.phone.display}</span>
                  </span>
                </a>
              </div>
            </div>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">
              Choose a car to book it on WhatsApp or by phone.
            </p>
          )}
          <p className="mt-4 text-sm text-muted-foreground">
            Fare quoted before you book. Prices are fixed one-way fares; tolls, waiting time and
            child seats are confirmed on booking.
          </p>
        </section>
      )}
      {showOrsAttribution && (
        <p className="mt-4 text-xs text-muted-foreground">
          ©{" "}
          <a
            href="https://openrouteservice.org"
            target="_blank"
            rel="noopener noreferrer"
            className="relative inline-block underline underline-offset-2 after:absolute after:-inset-x-1 after:-inset-y-4 after:content-['']"
          >
            openrouteservice.org
          </a>{" "}
          by HeiGIT | Map data ©{" "}
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noopener noreferrer"
            className="relative inline-block underline underline-offset-2 after:absolute after:-inset-x-1 after:-inset-y-4 after:content-['']"
          >
            OpenStreetMap contributors
          </a>
        </p>
      )}
    </div>
  );
}
