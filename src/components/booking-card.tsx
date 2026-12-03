"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import {
  ArrowUpDown,
  CircleAlert,
  MapPin,
  Minus,
  PlaneLanding,
  PlaneTakeoff,
  Plus,
  Users,
} from "lucide-react";

import { CallButton, WhatsAppButton } from "@/components/cta-buttons";
import {
  quoteCardClass,
  RouteSummary,
  RouteSummaryLoading,
  VehicleList,
  type QuoteResult,
} from "@/components/quote-results";
import { ButtonArrow } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import {
  bookingDateTimeSchema,
  formatBookingDateTime,
  UNSURE_TERMINAL,
} from "@/lib/booking-search";
import { buildBookingDateTime } from "@/lib/booking-time";
import { type VehicleId } from "@/lib/pricing";
import { cn } from "@/lib/utils";

type PlaceSuggestion = {
  id: string;
  label: string;
  coordinates: { longitude: number; latitude: number };
  /** Signed by /api/places; the quote is only worked out for a place it signed. */
  token: string;
};

/*
 * Every text field and select in the form shares one look: a 52px field with a hairline border
 * that darkens on hover and turns blue with a soft ring on focus. withIcon leaves room for a
 * leading icon.
 */
const ADDRESS_SEARCH_DOWN =
  "Address search is not available right now. Check your connection, or call or WhatsApp us.";
const MAX_PASSENGERS_OPTION = 9; // "9 or more": the form then asks the visitor to call.
const terminalOptions = [
  ...siteConfig.airport.terminals.map((value) => ({ value, label: value })),
  { value: UNSURE_TERMINAL, label: "Not sure" },
];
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
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMinDate(formatBookingDateTime(new Date()).slice(0, 10));
  }, []);

  // New prices: bring the route strip up under the sticky header (scroll-padding plus scroll-mt-2).
  useEffect(() => {
    if (!quote) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    resultsRef.current?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  }, [quote]);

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
        // A proxy or platform error page is not JSON; it then gets the general message below.
        const data = (await response.json().catch(() => ({}))) as {
          suggestions?: PlaceSuggestion[];
          error?: string;
        };
        if (!response.ok) {
          setSuggestions([]);
          setSuggestionsOpen(false);
          setSuggestionError(data.error || ADDRESS_SEARCH_DOWN);
          return;
        }
        setSuggestions(data.suggestions || []);
        setSuggestionsOpen(true);
        setActiveSuggestion(-1);
      } catch {
        // Offline or the request never got an answer. The browser's own error text ("Failed to
        // fetch") means nothing to a visitor, so it is never shown.
        if (controller.signal.aborted) return;
        setSuggestions([]);
        setSuggestionsOpen(false);
        setSuggestionError(ADDRESS_SEARCH_DOWN);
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
          placeToken: selectedPlace.token,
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
  const fittingCars = quote?.fares.filter((fare) => fare.passengers >= quote.passengers).length;

  // The stepper keeps the same values the form always used: "1" to "8", and "9" for 9 or more.
  function changePassengers(step: number) {
    const next = Math.min(MAX_PASSENGERS_OPTION, Math.max(1, passengerCount + step));
    if (next === passengerCount) return;
    setPassengers(String(next));
    clearQuote();
  }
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
          <div
            role="radiogroup"
            aria-label={`${fieldLabel} airport terminal`}
            className="grid grid-cols-3"
          >
            {terminalOptions.map((option) => (
              <label
                key={option.value}
                className="relative -ml-px flex min-h-13 cursor-pointer items-center justify-center border border-input bg-background px-2 text-center text-sm leading-tight font-semibold transition-colors duration-150 select-none first:ml-0 first:rounded-l-md last:rounded-r-md has-checked:z-10 has-checked:border-night has-checked:bg-night has-checked:text-white has-focus-visible:z-20 has-focus-visible:border-primary has-focus-visible:ring-4 has-focus-visible:ring-primary/25 motion-reduce:transition-none can-hover:hover:bg-muted"
              >
                <input
                  type="radio"
                  name={`${id}-terminal`}
                  value={option.value}
                  checked={terminal === option.value}
                  onChange={() => {
                    setTerminal(option.value);
                    clearQuote();
                  }}
                  required
                  className="sr-only"
                />
                {option.label}
              </label>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      {/* Step 1: the form. From lg it overlaps the hero photo, so it alone gets a lift. */}
      <div className={cn(quoteCardClass, "lg:border-transparent lg:p-8 lg:shadow-float")}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-heading text-2xl font-extrabold tracking-tight">Get a quote</h2>
          <fieldset>
            <legend className="sr-only">Journey direction</legend>
            <div className="relative grid grid-cols-2 rounded-md bg-muted p-1 sm:w-80">
              <span
                aria-hidden
                className={cn(
                  "pointer-events-none absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-sm bg-background shadow-soft transition-transform duration-300 ease-out-quart motion-reduce:transition-none",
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
                  className="relative flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-sm text-sm font-semibold text-muted-foreground has-checked:text-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring"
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

        <form noValidate onSubmit={handleSubmit} className="mt-6 grid gap-5">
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
              className="mx-auto -mb-1 flex size-11 items-center justify-center rounded-full border bg-background text-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50 sm:mx-0 sm:mb-1"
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
            <p className="-mt-2 text-sm text-muted-foreground" role="status">
              Searching addresses…
            </p>
          )}

          <div className="grid gap-5 sm:grid-cols-[minmax(0,13rem)_minmax(0,1fr)] sm:items-end xl:grid-cols-[13rem_minmax(0,1fr)_auto]">
            {/* Passengers: a stepper with the same values the form has always used. */}
            <div role="group" aria-labelledby={`${id}-passengers-label`}>
              <p id={`${id}-passengers-label`} className={labelClass}>
                Passengers
              </p>
              <div className="flex h-13 items-stretch rounded-md border border-input bg-background">
                <button
                  type="button"
                  aria-label="One fewer passenger"
                  aria-disabled={passengerCount <= 1}
                  onClick={() => changePassengers(-1)}
                  className="grid w-13 shrink-0 place-items-center rounded-l-md transition-colors hover:bg-muted focus-visible:z-10 focus-visible:ring-4 focus-visible:ring-primary/25 focus-visible:outline-none aria-disabled:cursor-not-allowed aria-disabled:text-muted-foreground/50 aria-disabled:hover:bg-transparent"
                >
                  <Minus aria-hidden className="size-5" />
                </button>
                <output
                  aria-live="polite"
                  className="flex flex-1 items-center justify-center gap-2 border-x border-input font-semibold tabular-nums"
                >
                  <Users aria-hidden className="size-4 text-muted-foreground" />
                  {passengerCount >= MAX_PASSENGERS_OPTION ? "9+" : passengerCount}
                  <span className="sr-only">
                    {passengerCount === 1 ? " passenger" : " passengers"}
                  </span>
                </output>
                <button
                  type="button"
                  aria-label="One more passenger"
                  aria-disabled={passengerCount >= MAX_PASSENGERS_OPTION}
                  onClick={() => changePassengers(1)}
                  className="grid w-13 shrink-0 place-items-center rounded-r-md transition-colors hover:bg-muted focus-visible:z-10 focus-visible:ring-4 focus-visible:ring-primary/25 focus-visible:outline-none aria-disabled:cursor-not-allowed aria-disabled:text-muted-foreground/50 aria-disabled:hover:bg-transparent"
                >
                  <Plus aria-hidden className="size-5" />
                </button>
              </div>
            </div>

            <fieldset className="min-w-0">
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
              <div className="grid gap-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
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

            {passengerCount <= 8 && (
              <button
                type="submit"
                disabled={loading}
                className="flex h-13 w-full items-center justify-center gap-2 rounded-md bg-primary px-7 font-bold text-primary-foreground transition-colors select-none hover:bg-primary-hover disabled:cursor-progress disabled:opacity-80 sm:col-span-2 xl:col-span-1 xl:w-auto"
              >
                {loading ? "Working out prices…" : "See prices"}
                {!loading && <ButtonArrow />}
              </button>
            )}
          </div>
        </form>

        {passengerCount > 8 && (
          <div role="status" aria-live="polite" className="mt-5 rounded-md border bg-subtle p-5">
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
            className="mt-5 flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm font-medium text-destructive"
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

        {showOrsAttribution && (
          <p className="mt-5 text-xs text-muted-foreground">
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

      {/*
       * Steps 2 to 4 appear below the form and rise in gently. When the prices arrive the page
       * scrolls once, so the route strip sits just under the sticky header with every car below
       * it; choosing a car never scrolls. The form stays above.
       */}
      <p className="sr-only" aria-live="polite">
        {quote
          ? `Prices ready. ${fittingCars} of ${quote.fares.length} cars fit ${quote.passengers} passengers.`
          : ""}
      </p>
      {(loading || quote) && (
        <div ref={resultsRef} className="grid scroll-mt-2 gap-3">
          {loading && <RouteSummaryLoading />}
          {quote && (
            <>
              <RouteSummary quote={quote} />
              <VehicleList
                quote={quote}
                idBase={id}
                selectedVehicle={selectedVehicle}
                onSelect={setSelectedVehicle}
              />
            </>
          )}
        </div>
      )}
    </div>
  );
}
