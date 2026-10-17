"use client";

import { useEffect, useId, useRef, useState, type ComponentProps, type FormEvent } from "react";
import { ChevronDown, MessageCircle, PlaneLanding, PlaneTakeoff } from "lucide-react";
import * as z from "zod/mini";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
    <p id={id} className="text-sm font-medium text-destructive">
      {message}
    </p>
  );
}

function NativeSelect({ className, ...props }: ComponentProps<"select">) {
  return (
    <div className="relative">
      <select
        className={cn(
          "h-11 w-full min-w-0 cursor-pointer appearance-none rounded-md border border-input bg-card py-2 pr-10 pl-3.5 text-base transition-colors outline-none invalid:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm [&_option]:text-foreground",
          className,
        )}
        {...props}
      />
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground"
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
        {toAirport ? "Pickup address or postcode" : "Drop-off address or postcode"}
      </Label>
      <Input
        ref={locationRef}
        id={fieldId("location")}
        name="location"
        autoComplete="street-address"
        placeholder="House number, street or postcode"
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
    <div key="airport" className="grid items-start gap-3 sm:grid-cols-[minmax(0,1fr)_10.5rem]">
      <div className="grid gap-2">
        <p className="text-sm leading-none font-medium">
          {toAirport ? "Drop-off airport" : "Pickup airport"}
        </p>
        <p className="flex min-h-11 items-center gap-2 rounded-md bg-muted px-3.5 text-sm font-medium">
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
    <div className="rounded-lg border bg-card p-5 text-card-foreground sm:p-7">
      <h2 className="text-xl font-bold sm:text-2xl">Get your fixed price</h2>

      <form noValidate onSubmit={handleSubmit} className="mt-5 grid gap-5">
        <fieldset>
          <legend className="sr-only">Journey direction</legend>
          <div className="grid grid-cols-2 gap-1 rounded-md bg-muted p-1">
            {directionOptions.map(({ value, label, icon: Icon }) => (
              <label
                key={value}
                className={cn(
                  "relative flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-sm px-2 text-sm font-semibold text-muted-foreground transition-colors select-none",
                  "hover:text-foreground has-checked:bg-card has-checked:text-foreground has-checked:ring-1 has-checked:ring-border",
                  "has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
                )}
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

        <div className="grid items-start gap-3 sm:grid-cols-[minmax(0,1fr)_10.5rem]">
          <div className="grid gap-2">
            <Label htmlFor={fieldId("dateTime")}>Pickup date &amp; time</Label>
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
            <Label htmlFor={fieldId("passengers")}>Passengers</Label>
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

        <div className="grid gap-3">
          <Button type="submit" variant="accent" size="lg" className="w-full">
            <MessageCircle aria-hidden />
            Send on WhatsApp
          </Button>
          <p className="text-center text-sm">
            Prefer to talk?{" "}
            <a
              href={contactLinks.phone}
              className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
            >
              Call {siteConfig.contact.phone.display}
            </a>
          </p>
          <p className="text-center text-xs text-muted-foreground">
            No payment now. We reply with your fixed fare.
          </p>
        </div>
      </form>
    </div>
  );
}
