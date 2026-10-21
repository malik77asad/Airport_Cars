"use client";

import { useEffect, useId, useRef, useState, type ComponentProps, type FormEvent } from "react";
import { ChevronDown, CircleAlert, Phone, PlaneLanding, PlaneTakeoff } from "lucide-react";
import * as z from "zod/mini";

import { ctaClassName, CtaChip, WhatsAppIcon } from "@/components/cta-buttons";
import { ButtonArrow } from "@/components/ui/button";
import { contactLinks, siteConfig } from "@/config/site";
import {
  bookingSearchSchema,
  buildWhatsAppUrl,
  formatBookingDateTime,
  getEarliestPickup,
  MAX_PASSENGERS,
  UNSURE_TERMINAL,
  type BookingSearch,
  type Direction,
} from "@/lib/booking-search";
import { cn } from "@/lib/utils";

type FormValues = {
  direction: Direction;
  location: string;
  terminal: string;
  dateTime: string;
  passengers: string;
};

type FieldName = Exclude<keyof BookingSearch, "direction">;
type FieldErrors = Partial<Record<FieldName, string>>;

const directionOptions = [
  { value: "to-airport", label: "To the airport", icon: PlaneTakeoff },
  { value: "from-airport", label: "From the airport", icon: PlaneLanding },
] as const;

const passengerOptions = Array.from({ length: MAX_PASSENGERS }, (_, index) => String(index + 1));

function fieldOrder(direction: Direction): FieldName[] {
  return direction === "to-airport"
    ? ["location", "terminal", "dateTime", "passengers"]
    : ["terminal", "location", "dateTime", "passengers"];
}

/*
 * Each field is a "segment": a rounded box holding a small label above a borderless control, so
 * the whole box is the target and shows the focus ring. On phones each box is 52px tall, like a
 * native app form. From xl the segments join into a single search bar, like the ones on travel
 * sites, with the submit button at its end.
 */
const segmentClass =
  "relative grid min-h-13 content-center gap-1 rounded-md border border-input bg-background px-3.5 py-1 transition-[border-color,box-shadow,background-color] sm:px-4 sm:py-2.5 duration-300 ease-out-quart hover:border-foreground/60 has-focus-visible:border-ring has-focus-visible:shadow-[0_0_0_1px_var(--ring)] has-aria-invalid:border-destructive motion-reduce:transition-none xl:min-h-16 xl:rounded-full xl:border-transparent xl:px-5 xl:hover:border-transparent xl:hover:bg-muted xl:has-focus-visible:border-transparent xl:has-focus-visible:bg-muted xl:has-focus-visible:shadow-[inset_0_0_0_2px_var(--ring)] xl:has-aria-invalid:border-transparent xl:has-aria-invalid:shadow-[inset_0_0_0_2px_var(--destructive)]";

/* A hairline between neighbouring segments in the xl search bar. */
const dividerClass =
  "xl:after:absolute xl:after:top-1/4 xl:after:-right-px xl:after:h-1/2 xl:after:w-px xl:after:bg-border";

const controlClass =
  "h-6 w-full min-w-0 border-0 bg-transparent p-0 text-base font-medium text-foreground outline-none placeholder:font-normal placeholder:text-muted-foreground focus-visible:outline-none sm:h-7";

/* From 375px the date and passengers share a row, so the address and terminal span both columns. */
const wideFieldClass = "min-[375px]:col-span-2 sm:col-span-1";

const segmentLabelClass = "text-xs font-semibold tracking-wide text-muted-foreground";

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p
      id={id}
      className="flex animate-in items-start gap-1.5 pb-1 text-sm leading-snug font-medium text-destructive duration-300 fade-in-0 motion-reduce:animate-none"
    >
      <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
      {message}
    </p>
  );
}

function NativeSelect({ className, ...props }: ComponentProps<"select">) {
  return (
    <div className="relative">
      <select
        className={cn(
          controlClass,
          "cursor-pointer appearance-none pr-8 invalid:font-normal invalid:text-muted-foreground [&_option]:text-foreground",
          className,
        )}
        {...props}
      />
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-0 size-4 -translate-y-1/2 text-muted-foreground"
      />
    </div>
  );
}

export function BookingCard() {
  const id = useId();
  const [values, setValues] = useState<FormValues>({
    direction: "to-airport",
    location: "",
    terminal: "",
    dateTime: "",
    passengers: "1",
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [minDateTime, setMinDateTime] = useState<string>();

  const locationRef = useRef<HTMLInputElement>(null);
  const terminalRef = useRef<HTMLSelectElement>(null);
  const dateTimeRef = useRef<HTMLInputElement>(null);
  const passengersRef = useRef<HTMLSelectElement>(null);
  const fieldRefs = {
    location: locationRef,
    terminal: terminalRef,
    dateTime: dateTimeRef,
    passengers: passengersRef,
  };

  useEffect(() => {
    setMinDateTime(formatBookingDateTime(getEarliestPickup()));
  }, []);

  const toAirport = values.direction === "to-airport";
  const fieldId = (name: FieldName) => `${id}-${name}`;
  const errorId = (name: FieldName) => `${id}-${name}-error`;
  const errorProps = (name: FieldName) => ({
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? errorId(name) : undefined,
  });

  function update<K extends keyof FormValues>(name: K, value: FormValues[K]) {
    setValues((current) => ({ ...current, [name]: value }));
    if (name !== "direction") {
      setErrors((current) => ({ ...current, [name]: undefined }));
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = bookingSearchSchema.safeParse(values);

    if (!result.success) {
      const { fieldErrors } = z.flattenError(result.error);
      const nextErrors: FieldErrors = {
        location: fieldErrors.location?.[0],
        terminal: fieldErrors.terminal?.[0],
        dateTime: fieldErrors.dateTime?.[0],
        passengers: fieldErrors.passengers?.[0],
      };
      setErrors(nextErrors);
      const firstInvalid = fieldOrder(values.direction).find((name) => nextErrors[name]);
      if (firstInvalid) fieldRefs[firstInvalid].current?.focus();
      return;
    }

    setErrors({});
    window.open(buildWhatsAppUrl(result.data), "_blank", "noopener,noreferrer");
  }

  const locationField = (
    <div key="location" className={cn(segmentClass, dividerClass, wideFieldClass)}>
      <label htmlFor={fieldId("location")} className={segmentLabelClass}>
        {toAirport ? "Pickup address" : "Drop-off address"}
      </label>
      <input
        ref={locationRef}
        id={fieldId("location")}
        name="location"
        autoComplete="street-address"
        placeholder="Street or postcode"
        maxLength={200}
        required
        value={values.location}
        onChange={(event) => update("location", event.target.value)}
        className={controlClass}
        {...errorProps("location")}
      />
      <FieldError id={errorId("location")} message={errors.location} />
    </div>
  );

  const terminalField = (
    <div key="terminal" className={cn(segmentClass, dividerClass, wideFieldClass)}>
      <label htmlFor={fieldId("terminal")} className={segmentLabelClass}>
        {siteConfig.airport.name}
      </label>
      <NativeSelect
        ref={terminalRef}
        id={fieldId("terminal")}
        name="terminal"
        required
        value={values.terminal}
        onChange={(event) => update("terminal", event.target.value)}
        {...errorProps("terminal")}
      >
        <option value="" disabled hidden>
          Select terminal
        </option>
        {siteConfig.airport.terminals.map((terminal) => (
          <option key={terminal} value={terminal}>
            {terminal}
          </option>
        ))}
        <option value={UNSURE_TERMINAL}>Not sure</option>
      </NativeSelect>
      <FieldError id={errorId("terminal")} message={errors.terminal} />
    </div>
  );

  return (
    <div className="rounded-lg bg-card p-4 shadow-heavy ring-1 ring-foreground/5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="px-1 font-heading text-2xl font-extrabold tracking-tight">Get your quote</h2>
        <fieldset>
          <legend className="sr-only">Journey</legend>
          <div className="relative grid grid-cols-2 rounded-full bg-muted p-1 sm:w-80">
            <span
              aria-hidden
              data-from-airport={toAirport ? undefined : ""}
              className="absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-background shadow-soft transition-transform duration-500 ease-out-quart data-from-airport:translate-x-full motion-reduce:transition-none"
            />
            {directionOptions.map(({ value, label, icon: Icon }) => (
              <label
                key={value}
                className="relative flex min-h-12 press cursor-pointer items-center justify-center gap-2 rounded-full px-2 text-sm font-semibold whitespace-nowrap text-muted-foreground transition-[color,scale] duration-300 select-none hover:text-foreground active:text-foreground has-checked:text-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
              >
                <input
                  type="radio"
                  name="direction"
                  value={value}
                  checked={values.direction === value}
                  onChange={() => update("direction", value)}
                  className="sr-only"
                />
                <Icon aria-hidden className="size-4 max-[399px]:hidden" />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <form
        noValidate
        onSubmit={handleSubmit}
        className="mt-4 grid gap-3 min-[375px]:grid-cols-[minmax(0,1fr)_6.5rem] sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,0.8fr)] xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1.05fr)_minmax(0,1.3fr)_minmax(0,0.7fr)_auto] xl:items-center xl:gap-0 xl:rounded-full xl:border xl:border-input xl:bg-background xl:p-2"
      >
        {toAirport ? [locationField, terminalField] : [terminalField, locationField]}

        <div className={cn(segmentClass, dividerClass)}>
          <label htmlFor={fieldId("dateTime")} className={segmentLabelClass}>
            Pickup date and time
          </label>
          <input
            ref={dateTimeRef}
            id={fieldId("dateTime")}
            name="dateTime"
            type="datetime-local"
            min={minDateTime}
            required
            value={values.dateTime}
            onChange={(event) => update("dateTime", event.target.value)}
            className={controlClass}
            {...errorProps("dateTime")}
          />
          <FieldError id={errorId("dateTime")} message={errors.dateTime} />
        </div>

        <div className={segmentClass}>
          <label htmlFor={fieldId("passengers")} className={segmentLabelClass}>
            Passengers
          </label>
          <NativeSelect
            ref={passengersRef}
            id={fieldId("passengers")}
            name="passengers"
            required
            value={values.passengers}
            onChange={(event) => update("passengers", event.target.value)}
            {...errorProps("passengers")}
          >
            {passengerOptions.map((count) => (
              <option key={count} value={count}>
                {count}
              </option>
            ))}
          </NativeSelect>
          <FieldError id={errorId("passengers")} message={errors.passengers} />
        </div>

        <button
          type="submit"
          className={cn(
            ctaClassName("whatsapp", "lg"),
            "mt-1 w-full min-[375px]:col-span-2 lg:col-span-4 xl:col-span-1 xl:mt-0 xl:ml-2 xl:h-16 xl:w-auto",
          )}
        >
          <CtaChip tone="whatsapp" size="lg">
            <WhatsAppIcon />
          </CtaChip>
          <span className="flex-1 text-left">Send on WhatsApp</span>
          <ButtonArrow />
        </button>
      </form>

      {/*
       * Phones: the call row, then the note. Wider: the note, then the call link, on one line. Both
       * stay on the left below lg, so the floating contact buttons on the right never cover them.
       */}
      <div className="mt-2 grid text-sm sm:flex sm:flex-row-reverse sm:items-center sm:justify-end sm:gap-x-6 lg:justify-between">
        <a
          href={contactLinks.phone}
          className="flex min-h-12 w-fit press items-center gap-2 px-1 whitespace-nowrap transition-[opacity,scale] duration-300 active:opacity-70 motion-reduce:transition-none"
        >
          <Phone aria-hidden className="size-4 text-accent" />
          <span className="text-muted-foreground">Prefer to talk?</span>
          <span className="link-underline font-semibold text-accent">
            Call {siteConfig.contact.phone.display}
          </span>
        </a>
        <p className="px-1 text-muted-foreground sm:py-2">No payment now. We reply with a quote.</p>
      </div>
    </div>
  );
}
