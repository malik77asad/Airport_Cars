"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { CircleAlert, PlaneLanding, PlaneTakeoff, Users, Briefcase } from "lucide-react";

import {
  CallButton,
  CtaChip,
  WhatsAppButton,
  WhatsAppIcon,
  ctaClassName,
} from "@/components/cta-buttons";
import { ButtonArrow } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import {
  formatBookingDateTime,
  formatQuoteRoute,
  getEarliestPickup,
  UNSURE_TERMINAL,
} from "@/lib/booking-search";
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
  dateTime: string;
  passengers: number;
  origin: string;
  destination: string;
  miles: number;
  durationSeconds?: number;
  fares: QuoteFare[];
};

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
  const [dateTime, setDateTime] = useState("");
  const [passengers, setPassengers] = useState("1");
  const [minDateTime, setMinDateTime] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [quote, setQuote] = useState<QuoteResult>();
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleId>();

  useEffect(() => {
    setMinDateTime(formatBookingDateTime(getEarliestPickup()));
  }, []);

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
        current.side === side && current.maxHeight === maxHeight
          ? current
          : { side, maxHeight },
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

    const passengerCount = Number(passengers);
    if (!address.trim() || !selectedPlace || !terminal || !dateTime) {
      const addressField = direction === "to-airport" ? "From" : "To";
      setError(
        `Choose a ${addressField} address from the suggestions and complete the airport terminal and date and time.`,
      );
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
          dateTime,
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
  const noAddressSuggestions =
    suggestionsOpen &&
    !suggestionsLoading &&
    suggestions.length === 0 &&
    address.trim().length >= 3 &&
    !suggestionError;
  const durationText = quote?.durationSeconds
    ? `About ${Math.max(1, Math.round(quote.durationSeconds / 60))} min drive`
    : undefined;
  const dateTimeLabel =
    direction === "from-airport" ? "Flight landing / pickup date and time" : "Pickup date and time";

  function renderJourneyField(position: "from" | "to") {
    const fieldLabel = position === "from" ? "From" : "To";
    const addressPosition = direction === "to-airport" ? "from" : "to";
    const fieldId = `${id}-${position}`;

    return (
      <div
        role="group"
        aria-labelledby={`${fieldId}-label`}
        className="min-w-0 min-h-42 rounded-lg border border-input bg-background p-3 sm:min-h-0"
      >
        <p id={`${fieldId}-label`} className="text-sm font-semibold">
          {fieldLabel}
        </p>
        {position === addressPosition ? (
          <div className="relative mt-2">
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
              placeholder="Start typing a UK address or postcode"
              required
              className="min-h-13 w-full rounded-md border border-input px-4 outline-none focus:ring-2 focus:ring-ring"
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
                      "min-h-11 w-full scroll-mt-[var(--header-height)] rounded px-3 py-2 text-left text-sm hover:bg-muted focus:bg-muted focus:outline-none",
                      activeSuggestion === index && "bg-muted",
                    )}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => choosePlace(place)}
                  >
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
          <>
            <div className="mt-2 flex flex-wrap items-baseline gap-x-2">
              <p className="font-semibold">{siteConfig.airport.name}</p>
              <p className="text-sm text-muted-foreground">Manchester M90 1QX</p>
            </div>
            <div className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 sm:block">
              <label
                htmlFor={`${id}-terminal`}
                className="text-sm font-semibold sm:mb-2 sm:block"
              >
                Terminal
              </label>
              <select
                id={`${id}-terminal`}
                aria-label={`${fieldLabel} airport terminal`}
                value={terminal}
                onChange={(event) => {
                  setTerminal(event.target.value);
                  clearQuote();
                }}
                required
                className="min-h-13 w-full rounded-md border border-input bg-background px-3"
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
          </>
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
      `Date and time: ${quote.dateTime.replace("T", " ")}`,
      `Passengers: ${quote.passengers}`,
      `Distance: ${quote.miles} miles`,
      `Vehicle: ${fare.name}`,
      `Quoted price: ${formatPrice(fare.price)}`,
    ].join("\n");
    return `https://wa.me/${siteConfig.contact.whatsapp}?text=${encodeURIComponent(text)}`;
  }

  return (
    <div className="rounded-lg bg-card p-4 shadow-heavy ring-1 ring-foreground/5 sm:p-6">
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
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-center">
          {renderJourneyField("from")}
          <button
            type="button"
            aria-label="Swap journey direction"
            title="Swap journey direction"
            disabled={loading}
            onClick={() =>
              changeDirection(direction === "to-airport" ? "from-airport" : "to-airport")
            }
            className="mx-auto flex size-11 scroll-mt-[var(--header-height)] items-center justify-center rounded-full border bg-background text-2xl leading-none shadow-soft transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50 sm:mx-0"
          >
            <span aria-hidden>⇅</span>
          </button>
          {renderJourneyField("to")}
        </div>

        {suggestionsLoading && (
          <p className="text-sm text-muted-foreground" role="status">
            Searching addresses…
          </p>
        )}
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] xl:items-end">
          <div>
            <label htmlFor={`${id}-date`} className="mb-2 block text-sm font-semibold">
              {dateTimeLabel}
            </label>
            <input
              id={`${id}-date`}
              type="datetime-local"
              min={minDateTime}
              value={dateTime}
              onChange={(event) => {
                setDateTime(event.target.value);
                clearQuote();
              }}
              required
              className="min-h-13 w-full rounded-md border border-input px-3"
            />
          </div>
          <div>
            <label htmlFor={`${id}-passengers`} className="mb-2 block text-sm font-semibold">
              Passengers
            </label>
            <select
              id={`${id}-passengers`}
              value={passengers}
              onChange={(event) => {
                setPassengers(event.target.value);
                clearQuote();
              }}
              className="min-h-13 w-full rounded-md border border-input bg-background px-3"
            >
              {Array.from({ length: 8 }, (_, index) => index + 1).map((count) => (
                <option key={count} value={count}>
                  {count}
                </option>
              ))}
              <option value="9">9 or more</option>
            </select>
          </div>
          {passengerCount <= 8 && (
            <button
              type="submit"
              disabled={loading}
              className={cn(
                ctaClassName("call", "lg"),
                "min-h-13 scroll-mt-[var(--header-height)] transition-none sm:col-span-2 xl:col-span-1 xl:w-auto can-hover:hover:translate-y-0",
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
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {quote.fares.map((fare) => {
              const disabled = fare.passengers < quote.passengers;
              return (
                <label
                  key={fare.vehicle}
                  className={cn(
                    "relative rounded-lg border bg-card p-3",
                    disabled
                      ? "opacity-50"
                      : "cursor-pointer has-checked:ring-2 has-checked:ring-primary",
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
                  <div className="relative aspect-[3/2] overflow-hidden rounded-md bg-muted">
                    <Image
                      src={fare.image}
                      alt={fare.name}
                      fill
                      sizes="(min-width: 1024px) 25vw, 50vw"
                      className="object-cover"
                    />
                  </div>
                  <h3 className="mt-3 font-heading text-lg font-extrabold">{fare.name}</h3>
                  <dl className="mt-2 flex gap-3 text-sm">
                    <div className="flex items-center gap-1">
                      <Users aria-hidden className="size-4" />
                      <dd>{fare.passengers} seats</dd>
                    </div>
                    <div className="flex items-center gap-1">
                      <Briefcase aria-hidden className="size-4" />
                      <dd>{fare.bags} bags</dd>
                    </div>
                  </dl>
                  {disabled ? (
                    <p className="mt-3 text-sm font-semibold text-destructive">
                      Too few seats for {quote.passengers} passengers
                    </p>
                  ) : (
                    <p className="mt-3 font-heading text-2xl font-extrabold text-primary">
                      {formatPrice(fare.price)}
                    </p>
                  )}
                </label>
              );
            })}
          </div>
          {selectedVehicle && (
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <a
                href={whatsappUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(ctaClassName("whatsapp", "lg"), "w-full sm:w-auto")}
              >
                <CtaChip tone="whatsapp" size="lg">
                  <WhatsAppIcon />
                </CtaChip>
                <span>Book on WhatsApp</span>
                <ButtonArrow />
              </a>
              <CallButton />
            </div>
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
            className="underline underline-offset-2"
          >
            openrouteservice.org
          </a>{" "}
          by HeiGIT | Map data ©{" "}
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2"
          >
            OpenStreetMap contributors
          </a>
        </p>
      )}
    </div>
  );
}
