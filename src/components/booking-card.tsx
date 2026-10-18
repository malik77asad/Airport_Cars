"use client";

import { useEffect, useId, useRef, useState, type ComponentProps, type FormEvent } from "react";
import { ChevronDown, PlaneLanding, PlaneTakeoff } from "lucide-react";
import * as z from "zod/mini";

import { ctaClassName, CtaChip, WhatsAppIcon } from "@/components/cta-buttons";
import { ButtonArrow } from "@/components/ui/button";
import { fieldClassName, Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  { value: "to-airport", label: "To airport", icon: PlaneTakeoff },
  { value: "from-airport", label: "From airport", icon: PlaneLanding },
] as const;

const passengerOptions = Array.from({ length: MAX_PASSENGERS }, (_, index) => String(index + 1));

function fieldOrder(direction: Direction): FieldName[] {
  return direction === "to-airport"
    ? ["location", "terminal", "dateTime", "passengers"]
    : ["terminal", "location", "dateTime", "passengers"];
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p
      id={id}
      className="animate-in text-sm font-medium text-destructive duration-300 fade-in-0 motion-reduce:animate-none"
    >
      {message}
    </p>
  );
}

/** Step number before a label. CSS counts in document order, so the direction flip renumbers. */
function StepNumber() {
  return <span aria-hidden className="step-number" />;
}

function NativeSelect({ className, ...props }: ComponentProps<"select">) {
  return (
    <div className="relative">
      <select
        className={cn(
          fieldClassName,
          "cursor-pointer appearance-none pr-10 invalid:text-muted-foreground [&_option]:text-foreground",
          className,
        )}
        {...props}
      />
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-muted-foreground"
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
    <div key="location" className="grid gap-2">
      <Label htmlFor={fieldId("location")}>
        <StepNumber />
        {toAirport ? "Pickup address or postcode" : "Drop-off address or postcode"}
      </Label>
      <Input
        ref={locationRef}
        id={fieldId("location")}
        name="location"
        autoComplete="street-address"
        placeholder="Street or postcode"
        maxLength={200}
        required
        value={values.location}
        onChange={(event) => update("location", event.target.value)}
        {...errorProps("location")}
      />
      <FieldError id={errorId("location")} message={errors.location} />
    </div>
  );

  const airportField = (
    <div key="airport" className="grid items-start gap-4 sm:grid-cols-[minmax(0,1fr)_11rem]">
      <div className="grid gap-2">
        <p className="flex items-center gap-2 text-sm leading-none font-medium">
          <StepNumber />
          {toAirport ? "Drop-off airport" : "Pickup airport"}
        </p>
        <p className="flex min-h-12 items-center gap-2 rounded-md bg-muted px-4 font-medium">
          {toAirport ? (
            <PlaneTakeoff aria-hidden className="size-4 shrink-0 text-muted-foreground" />
          ) : (
            <PlaneLanding aria-hidden className="size-4 shrink-0 text-muted-foreground" />
          )}
          {siteConfig.airport.name}
        </p>
      </div>
      <div className="grid gap-2">
        <Label htmlFor={fieldId("terminal")}>Terminal</Label>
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
    </div>
  );

  return (
    <div className="rounded-lg border bg-card p-6 text-card-foreground sm:p-8">
      <h2 className="font-heading type-h3">Get your fixed fare</h2>

      <form noValidate onSubmit={handleSubmit} className="mt-6 grid gap-6 [counter-reset:step]">
        <fieldset className="grid gap-2">
          <legend className="mb-2 flex items-center gap-2 text-sm leading-none font-medium">
            <StepNumber />
            Journey
          </legend>
          <div className="relative grid grid-cols-2 rounded-full border bg-background p-1">
            <span
              aria-hidden
              data-from-airport={toAirport ? undefined : ""}
              className="absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-primary transition-transform duration-500 ease-out-quart data-from-airport:translate-x-full motion-reduce:transition-none"
            />
            {directionOptions.map(({ value, label, icon: Icon }) => (
              <label
                key={value}
                className="relative flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full px-2 text-sm font-semibold text-muted-foreground transition-colors duration-300 select-none hover:text-foreground has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
              >
                <input
                  type="radio"
                  name="direction"
                  value={value}
                  checked={values.direction === value}
                  onChange={() => update("direction", value)}
                  className="sr-only"
                />
                <Icon aria-hidden className="size-4" />
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        {toAirport ? [locationField, airportField] : [airportField, locationField]}

        <div className="grid items-start gap-4 sm:grid-cols-[minmax(0,1fr)_11rem]">
          <div className="grid gap-2">
            <Label htmlFor={fieldId("dateTime")}>
              <StepNumber />
              Pickup date and time
            </Label>
            <Input
              ref={dateTimeRef}
              id={fieldId("dateTime")}
              name="dateTime"
              type="datetime-local"
              min={minDateTime}
              required
              value={values.dateTime}
              onChange={(event) => update("dateTime", event.target.value)}
              {...errorProps("dateTime")}
            />
            <FieldError id={errorId("dateTime")} message={errors.dateTime} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor={fieldId("passengers")}>
              <StepNumber />
              Passengers
            </Label>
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
        </div>

        <div className="grid gap-2 border-t pt-6">
          <button type="submit" className={cn(ctaClassName("whatsapp", "lg"), "w-full")}>
            <CtaChip tone="whatsapp" size="lg">
              <WhatsAppIcon />
            </CtaChip>
            <span className="flex-1 text-left">Send on WhatsApp</span>
            <ButtonArrow />
          </button>
          <div className="flex flex-wrap items-center justify-between gap-x-4 text-sm">
            <p className="py-2 text-muted-foreground">
              No payment now. We reply with your fixed fare.
            </p>
            <a
              href={contactLinks.phone}
              className="inline-flex min-h-12 items-center font-semibold whitespace-nowrap"
            >
              <span className="link-underline">Or call {siteConfig.contact.phone.display}</span>
            </a>
          </div>
        </div>
      </form>
    </div>
  );
}
