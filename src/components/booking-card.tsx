"use client";

import { useEffect, useId, useRef, useState, type ComponentProps, type FormEvent } from "react";
import { ChevronDown, PlaneLanding, PlaneTakeoff } from "lucide-react";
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
 * the whole box is the target and shows the focus ring. From xl the segments join into a single
 * search bar, like the ones on travel sites, with the submit button at its end.
 */
const segmentClass =
  "relative grid content-center gap-1 rounded-md border border-input bg-background px-4 py-2.5 transition-[border-color,box-shadow,background-color] duration-300 ease-out-quart hover:border-foreground/60 has-focus-visible:border-ring has-focus-visible:shadow-[0_0_0_1px_var(--ring)] has-aria-invalid:border-destructive motion-reduce:transition-none xl:min-h-16 xl:rounded-full xl:border-transparent xl:px-5 xl:hover:border-transparent xl:hover:bg-muted xl:has-focus-visible:border-transparent xl:has-focus-visible:bg-muted xl:has-focus-visible:shadow-[inset_0_0_0_2px_var(--ring)] xl:has-aria-invalid:border-transparent xl:has-aria-invalid:shadow-[inset_0_0_0_2px_var(--destructive)]";

/* A hairline between neighbouring segments in the xl search bar. */
const dividerClass =
  "xl:after:absolute xl:after:top-1/4 xl:after:-right-px xl:after:h-1/2 xl:after:w-px xl:after:bg-border";

const controlClass =
  "h-7 w-full min-w-0 border-0 bg-transparent p-0 text-base font-medium text-foreground outline-none placeholder:font-normal placeholder:text-muted-foreground focus-visible:outline-none";

const segmentLabelClass = "text-xs font-semibold tracking-wide text-muted-foreground";

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p
      id={id}
      className="animate-in text-xs font-medium text-destructive duration-300 fade-in-0 motion-reduce:animate-none"
    >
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
    <div key="location" className={cn(segmentClass, dividerClass)}>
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
    <div key="terminal" className={cn(segmentClass, dividerClass)}>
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
      </NativeSelect>
      <FieldError id={errorId("terminal")} message={errors.terminal} />
    </div>
  );

  return (
    <div className="rounded-lg bg-card p-4 shadow-float ring-1 ring-foreground/5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="px-1 font-heading text-xl font-bold tracking-tight">Get your quote</h2>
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
                className="relative flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full px-2 text-sm font-semibold whitespace-nowrap text-muted-foreground transition-colors duration-300 select-none hover:text-foreground has-checked:text-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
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
        className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,0.8fr)] xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1.05fr)_minmax(0,1.3fr)_minmax(0,0.7fr)_auto] xl:items-center xl:gap-0 xl:rounded-full xl:border xl:border-input xl:bg-background xl:p-2"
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
            "mt-1 w-full sm:col-span-2 lg:col-span-4 xl:col-span-1 xl:mt-0 xl:ml-2 xl:h-16 xl:w-auto",
          )}
        >
          <CtaChip tone="whatsapp" size="lg">
            <WhatsAppIcon />
          </CtaChip>
          <span className="flex-1 text-left">Send on WhatsApp</span>
          <ButtonArrow />
        </button>
      </form>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 px-1 text-sm">
        <p className="py-2 text-muted-foreground">No payment now. We reply with a quote.</p>
        <a
          href={contactLinks.phone}
          className="inline-flex min-h-12 items-center font-semibold whitespace-nowrap text-accent"
        >
          <span className="link-underline">Or call {siteConfig.contact.phone.display}</span>
        </a>
      </div>
    </div>
  );
}
