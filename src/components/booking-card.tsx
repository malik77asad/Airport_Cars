"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import {
  ArrowLeftRight,
  CalendarDays,
  CircleAlert,
  Clock,
  Info,
  Minus,
  Plus,
  Users,
} from "lucide-react";

import {
  AddressField,
  fieldBoxClass,
  fieldClass,
  fieldLabelClass,
  type PlaceSuggestion,
} from "@/components/address-field";
import { BookingConfirmation } from "@/components/booking-confirmation";
import { BookingDetailsForm } from "@/components/booking-details-form";
import { CallButton, WhatsAppButton } from "@/components/cta-buttons";
import {
  quoteCardClass,
  RouteSummary,
  RouteSummaryLoading,
  VehicleList,
  type QuoteResult,
} from "@/components/quote-results";
import { Button, ButtonArrow } from "@/components/ui/button";
import type { Booking } from "@/lib/booking";
import { formatBookingDateTime, getLatestPickup, pickupDateTimeSchema } from "@/lib/booking-search";
import { buildBookingDateTime, formatBookingDateTimeForDisplay } from "@/lib/booking-time";
import type { VehicleId } from "@/lib/pricing";
import { cn } from "@/lib/utils";

const MAX_ONLINE_PASSENGERS = 8;
const MAX_PASSENGERS_OPTION = 9; // "9 or more": the form then asks the visitor to call.
const fieldIconClass =
  "pointer-events-none absolute top-1/2 left-4 z-10 size-5.5 -translate-y-1/2 text-accent";
/** One of the three parts of the time, side by side inside a single field box. */
const timePartClass =
  "h-full w-full min-w-0 cursor-pointer appearance-none rounded-sm bg-transparent px-2 pt-6 text-base max-[22rem]:px-1.5 outline-hidden transition-colors hover:bg-muted/60 focus-visible:bg-muted aria-invalid:text-destructive [&>option]:text-foreground";
const stepButtonClass =
  "grid size-11 shrink-0 place-items-center rounded-full border border-input/55 transition-colors hover:border-foreground/45 hover:bg-muted focus-visible:ring-4 focus-visible:ring-champagne/45 focus-visible:outline-none aria-disabled:cursor-not-allowed aria-disabled:opacity-35 aria-disabled:hover:bg-transparent";

type Confirmed = { booking: Booking; emailSent: boolean };

export function BookingCard({
  showOrsAttribution,
  cardPayments,
}: {
  showOrsAttribution: boolean;
  cardPayments: boolean;
}) {
  const id = useId();
  const [pickup, setPickup] = useState<PlaceSuggestion>();
  const [dropoff, setDropoff] = useState<PlaceSuggestion>();
  const [pickupDate, setPickupDate] = useState("");
  const [pickupHour, setPickupHour] = useState("");
  const [pickupMinute, setPickupMinute] = useState("");
  const [pickupPeriod, setPickupPeriod] = useState("");
  const [passengers, setPassengers] = useState(1);
  const [minDate, setMinDate] = useState("");
  const [maxDate, setMaxDate] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [invalid, setInvalid] = useState<{ pickup?: boolean; dropoff?: boolean; time?: boolean }>(
    {},
  );
  const [loading, setLoading] = useState(false);
  const [quote, setQuote] = useState<QuoteResult>();
  const [quoteDateTime, setQuoteDateTime] = useState("");
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleId>();
  const [confirmed, setConfirmed] = useState<Confirmed>();
  // Bumped on swap and reset, so both address fields start fresh from their new place.
  const [fieldsKey, setFieldsKey] = useState(0);
  const resultsRef = useRef<HTMLDivElement>(null);
  const confirmationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMinDate(formatBookingDateTime(new Date()).slice(0, 10));
    setMaxDate(formatBookingDateTime(getLatestPickup()).slice(0, 10));
    // Back from Stripe without paying: say so once, then tidy the address bar.
    const params = new URLSearchParams(window.location.search);
    if (params.get("payment") === "cancelled") {
      setNotice("Payment was cancelled, so no booking was made. You can try again below.");
      params.delete("payment");
      const query = params.toString();
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${query ? `?${query}` : ""}#booking`,
      );
    }
  }, []);

  function scrollTo(element: HTMLElement | null) {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }

  // New prices: bring the route strip up under the navbar.
  useEffect(() => {
    if (quote) scrollTo(resultsRef.current);
  }, [quote]);

  // The form that held focus is gone once the booking is made: move focus to the confirmation, so
  // keyboard and screen-reader users land on it rather than at the top of the page.
  useEffect(() => {
    if (!confirmed) return;
    scrollTo(confirmationRef.current);
    confirmationRef.current?.focus({ preventScroll: true });
  }, [confirmed]);

  function clearQuote() {
    setQuote(undefined);
    setSelectedVehicle(undefined);
    setError("");
  }

  function changePassengers(step: number) {
    const next = Math.min(MAX_PASSENGERS_OPTION, Math.max(1, passengers + step));
    if (next === passengers) return;
    setPassengers(next);
    clearQuote();
  }

  function swap() {
    setPickup(dropoff);
    setDropoff(pickup);
    setFieldsKey((key) => key + 1);
    clearQuote();
  }

  async function fetchQuote(keepVehicle = false) {
    if (!pickup || !dropoff) return;
    setLoading(true);
    try {
      const response = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pickup: { label: pickup.label, ref: pickup.ref, token: pickup.token },
          dropoff: { label: dropoff.label, ref: dropoff.ref, token: dropoff.token },
          passengers,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as QuoteResult & {
        error?: string;
        fallback?: string;
      };
      if (!response.ok) {
        setQuote(undefined);
        setError(
          `${data.error || "We could not calculate this fare."}${data.fallback ? ` ${data.fallback}.` : ""}`,
        );
        return;
      }
      setQuote(data);
      if (!keepVehicle) setSelectedVehicle(undefined);
    } catch {
      setError("We could not calculate this fare. Call or WhatsApp us for a quote.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    clearQuote();

    if (!pickup || !dropoff) {
      setInvalid({ pickup: !pickup, dropoff: !dropoff });
      setError("Choose the pickup and drop-off addresses from the suggestions.");
      return;
    }
    const time = buildBookingDateTime({
      date: pickupDate,
      hour: pickupHour,
      minute: pickupMinute,
      period: pickupPeriod,
    });
    const timeCheck = pickupDateTimeSchema.safeParse(time.dateTime ?? "");
    if (time.error || !time.dateTime || !timeCheck.success) {
      setInvalid({ time: true });
      setError(
        time.error ||
          (!timeCheck.success && timeCheck.error.issues[0]?.message) ||
          "Choose the pickup date and time",
      );
      return;
    }
    setInvalid({});
    setQuoteDateTime(time.dateTime);
    await fetchQuote();
  }

  function startAgain() {
    setConfirmed(undefined);
    setQuote(undefined);
    setSelectedVehicle(undefined);
    setPickup(undefined);
    setDropoff(undefined);
    setPickupDate("");
    setPickupHour("");
    setPickupMinute("");
    setPickupPeriod("");
    setPassengers(1);
    setFieldsKey((key) => key + 1);
  }

  if (confirmed) {
    return (
      <div
        ref={confirmationRef}
        tabIndex={-1}
        className="grid scroll-mt-2 grid-cols-1 gap-3 outline-none"
      >
        <BookingConfirmation booking={confirmed.booking} emailSent={confirmed.emailSent} />
        <button
          type="button"
          onClick={startAgain}
          className="min-h-11 justify-self-start rounded-md px-1 text-sm font-semibold underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          Book another journey
        </button>
      </div>
    );
  }

  const tooMany = passengers > MAX_ONLINE_PASSENGERS;
  const fittingCars = quote?.fares.filter((fare) => fare.passengers >= quote.passengers).length;
  const timeFieldClass = (empty: boolean) =>
    cn(timePartClass, empty ? "text-muted-foreground" : "font-semibold");

  return (
    <div className="grid grid-cols-1 gap-3">
      {/* Step 1: the journey. It rests on the hero's cloud line, so it alone gets a lift. */}
      <div className={cn(quoteCardClass, "border-transparent shadow-float lg:p-8 xl:p-9")}>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 className="font-heading text-[1.75rem] leading-tight lg:text-[2rem]">
            Book your taxi
          </h2>
          <p className="text-sm text-muted-foreground">Any UK address or postcode</p>
        </div>

        {notice && (
          <p
            role="status"
            className="mt-4 flex items-start gap-2 rounded-md bg-tint p-4 text-sm font-medium"
          >
            <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-accent" />
            {notice}
          </p>
        )}

        <form noValidate onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 gap-4 lg:mt-6">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-start sm:gap-3">
            <AddressField
              key={`pickup-${fieldsKey}`}
              id={`${id}-pickup`}
              label="Pickup address"
              placeholder="Address or postcode"
              place={pickup}
              invalid={invalid.pickup}
              onChange={(place) => {
                setPickup(place);
                setInvalid((current) => ({ ...current, pickup: false }));
                clearQuote();
              }}
            />
            <button
              type="button"
              aria-label="Swap pickup and drop-off"
              title="Swap pickup and drop-off"
              disabled={loading || (!pickup && !dropoff)}
              onClick={swap}
              className="group/swap mx-auto -my-1 flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground transition-[background-color,opacity] duration-300 hover:bg-primary-hover focus-visible:ring-4 focus-visible:ring-champagne/60 focus-visible:outline-none disabled:bg-muted disabled:text-muted-foreground sm:mx-0 sm:mt-3 sm:mb-0"
            >
              <ArrowLeftRight
                aria-hidden
                strokeWidth={1.75}
                className="size-4.5 rotate-90 transition-transform duration-500 ease-out-quart group-enabled/swap:group-hover/swap:rotate-270 motion-reduce:transition-none sm:rotate-0 sm:group-enabled/swap:group-hover/swap:rotate-180"
              />
            </button>
            <AddressField
              key={`dropoff-${fieldsKey}`}
              id={`${id}-dropoff`}
              label="Drop-off address"
              placeholder="Address or postcode"
              place={dropoff}
              invalid={invalid.dropoff}
              onChange={(place) => {
                setDropoff(place);
                setInvalid((current) => ({ ...current, dropoff: false }));
                clearQuote();
              }}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1.25fr)_minmax(0,1fr)_auto]">
            <fieldset className="contents">
              <legend className="sr-only">Pickup date and time</legend>
              <div className="relative min-w-0">
                <span aria-hidden className={cn(fieldLabelClass, "left-12.5")}>
                  Pickup date
                </span>
                <CalendarDays aria-hidden strokeWidth={1.5} className={fieldIconClass} />
                <input
                  type="date"
                  aria-label="Pickup date"
                  min={minDate}
                  max={maxDate}
                  value={pickupDate}
                  aria-invalid={(invalid.time && !pickupDate) || undefined}
                  onChange={(event) => {
                    setPickupDate(event.target.value);
                    clearQuote();
                  }}
                  className={cn(
                    fieldClass,
                    "appearance-none pl-12.5",
                    pickupDate ? "font-semibold" : "text-muted-foreground",
                  )}
                />
              </div>
              <div
                className={cn(
                  fieldBoxClass,
                  "relative pl-10.5 focus-within:border-foreground focus-within:bg-card focus-within:ring-4 focus-within:ring-champagne/35 has-aria-invalid:border-destructive can-hover:hover:border-foreground/45",
                )}
              >
                <span aria-hidden className={cn(fieldLabelClass, "left-12.5")}>
                  Pickup time
                </span>
                <Clock aria-hidden strokeWidth={1.5} className={fieldIconClass} />
                <div className="grid h-full grid-cols-[1fr_0.85fr_1.25fr] pr-1 sm:grid-cols-3">
                  <select
                    aria-label="Pickup hour"
                    value={pickupHour}
                    aria-invalid={(invalid.time && !pickupHour) || undefined}
                    onChange={(event) => {
                      setPickupHour(event.target.value);
                      clearQuote();
                    }}
                    className={timeFieldClass(!pickupHour)}
                  >
                    <option value="" disabled>
                      Hour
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
                    aria-invalid={(invalid.time && !pickupMinute) || undefined}
                    onChange={(event) => {
                      setPickupMinute(event.target.value);
                      clearQuote();
                    }}
                    className={timeFieldClass(!pickupMinute)}
                  >
                    <option value="" disabled>
                      Min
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
                    aria-invalid={(invalid.time && !pickupPeriod) || undefined}
                    onChange={(event) => {
                      setPickupPeriod(event.target.value);
                      clearQuote();
                    }}
                    className={timeFieldClass(!pickupPeriod)}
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

            <div
              role="group"
              aria-labelledby={`${id}-passengers-label`}
              className={cn(fieldBoxClass, "relative flex items-center gap-1 pr-2.5 pl-12.5")}
            >
              <p id={`${id}-passengers-label`} className={cn(fieldLabelClass, "left-12.5")}>
                Passengers
              </p>
              <Users aria-hidden strokeWidth={1.5} className={fieldIconClass} />
              <output aria-live="polite" className="flex-1 pt-5 font-semibold tabular-nums">
                {passengers >= MAX_PASSENGERS_OPTION ? "9+" : passengers}
                <span className="sr-only">{passengers === 1 ? " passenger" : " passengers"}</span>
              </output>
              <button
                type="button"
                aria-label="One fewer passenger"
                aria-disabled={passengers <= 1}
                onClick={() => changePassengers(-1)}
                className={stepButtonClass}
              >
                <Minus aria-hidden strokeWidth={1.75} className="size-4.5" />
              </button>
              <button
                type="button"
                aria-label="One more passenger"
                aria-disabled={passengers >= MAX_PASSENGERS_OPTION}
                onClick={() => changePassengers(1)}
                className={stepButtonClass}
              >
                <Plus aria-hidden strokeWidth={1.75} className="size-4.5" />
              </button>
            </div>

            {!tooMany && (
              <Button type="submit" disabled={loading} className="h-17 rounded-md px-8 text-base">
                {loading ? "Working out prices…" : "See prices"}
                {!loading && <ButtonArrow />}
              </Button>
            )}
          </div>
        </form>

        {tooMany && (
          <div role="status" aria-live="polite" className="mt-5 rounded-md bg-subtle p-5 lg:p-6">
            <h3 className="font-heading text-2xl">Call us for a larger vehicle</h3>
            <p className="mt-2 text-muted-foreground">
              Online booking is for up to {MAX_ONLINE_PASSENGERS} passengers. We can arrange a
              larger vehicle.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <CallButton />
              <WhatsAppButton />
            </div>
          </div>
        )}

        {error && (
          <>
            <div
              role="alert"
              className="mt-5 flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm font-medium text-destructive"
            >
              <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
              <span>{error}</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-3">
              <CallButton />
              <WhatsAppButton />
            </div>
          </>
        )}

        <p className="mt-6 text-xs text-muted-foreground">
          Postcodes and towns: contains OS, Royal Mail and ONS data, ©{" "}
          <a
            href="/fleet#photo-credits"
            className="relative inline-block underline underline-offset-2 after:absolute after:-inset-x-1 after:-inset-y-4 after:content-['']"
          >
            Crown copyright and others
          </a>
          .
        </p>
        {showOrsAttribution && (
          <p className="mt-1 text-xs text-muted-foreground">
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

      <p className="sr-only" aria-live="polite">
        {quote
          ? `Prices ready. ${fittingCars} of ${quote.fares.length} cars fit ${quote.passengers} passengers.`
          : ""}
      </p>
      {(loading || quote) && (
        <div ref={resultsRef} className="grid scroll-mt-2 grid-cols-1 gap-3">
          {loading && !quote && <RouteSummaryLoading />}
          {quote && (
            <>
              <RouteSummary quote={quote} />
              <VehicleList
                quote={quote}
                idBase={id}
                selectedVehicle={selectedVehicle}
                onSelect={setSelectedVehicle}
                renderBooking={(fare) => (
                  <BookingDetailsForm
                    key={fare.vehicle}
                    quote={quote}
                    fare={fare}
                    dateTime={quoteDateTime}
                    dateTimeLabel={formatBookingDateTimeForDisplay(quoteDateTime)}
                    cardPayments={cardPayments}
                    onConfirmed={(booking, emailSent) => setConfirmed({ booking, emailSent })}
                    onExpired={() => {
                      setNotice(
                        "Your price was more than two hours old, so we worked it out again.",
                      );
                      void fetchQuote(true);
                    }}
                  />
                )}
              />
            </>
          )}
        </div>
      )}
    </div>
  );
}
