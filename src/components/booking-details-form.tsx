"use client";

import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Banknote, CircleAlert, CreditCard, Lock } from "lucide-react";
import * as z from "zod/mini";

import { fieldClass } from "@/components/address-field";
import type { QuoteFare, QuoteResult } from "@/components/quote-results";
import { ButtonArrow } from "@/components/ui/button";
import {
  customerSchema,
  paymentLabels,
  type Booking,
  type CustomerDetails,
  type PaymentMethod,
} from "@/lib/booking";
import { formatPrice, RATES } from "@/lib/pricing";
import { cn } from "@/lib/utils";

type FieldName = keyof CustomerDetails;
type FieldErrors = Partial<Record<FieldName, string>>;

const FIELD_ORDER: FieldName[] = ["name", "phone", "email", "flightNumber", "notes"];

const paymentOptions: { value: PaymentMethod; icon: typeof CreditCard; hint: string }[] = [
  { value: "card", icon: CreditCard, hint: "Secure payment page by Stripe" },
  { value: "cash", icon: Banknote, hint: "Pay at the end of the journey" },
];

function Field({
  id,
  label,
  optional,
  error,
  children,
  className,
}: {
  id: string;
  label: string;
  optional?: boolean;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold">
        {label}
        {optional && <span className="font-normal text-muted-foreground"> (optional)</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 flex items-start gap-1.5 text-sm text-destructive">
          <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

type BookingDetailsFormProps = {
  quote: QuoteResult;
  fare: QuoteFare;
  dateTime: string;
  dateTimeLabel: string;
  cardPayments: boolean;
  onConfirmed: (booking: Booking, emailSent: boolean) => void;
  /** The quote is too old to book: the parent works the price out again. */
  onExpired: () => void;
};

/**
 * Step 4: the few details the driver needs, the payment choice, and the button that books.
 * Cash bookings are confirmed here; card bookings go to Stripe's payment page and come back to
 * /booking/confirmed.
 */
export function BookingDetailsForm({
  quote,
  fare,
  dateTime,
  dateTimeLabel,
  cardPayments,
  onConfirmed,
  onExpired,
}: BookingDetailsFormProps) {
  const id = useId();
  const models = RATES[fare.vehicle].models;
  const [values, setValues] = useState<Required<CustomerDetails>>({
    name: "",
    phone: "",
    email: "",
    flightNumber: "",
    notes: "",
  });
  const [model, setModel] = useState("");
  const [payment, setPayment] = useState<PaymentMethod>(cardPayments ? "card" : "cash");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const fieldRefs = useRef<Partial<Record<FieldName, HTMLInputElement | HTMLTextAreaElement>>>({});
  const airportTrip = /airport/i.test(`${quote.pickup} ${quote.dropoff}`);

  function update(name: FieldName, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
  }

  function inputProps(name: FieldName) {
    const fieldId = `${id}-${name}`;
    return {
      id: fieldId,
      name,
      value: values[name],
      ref: (element: HTMLInputElement | HTMLTextAreaElement | null) => {
        if (element) fieldRefs.current[name] = element;
      },
      "aria-invalid": errors[name] ? true : undefined,
      "aria-describedby": errors[name] ? `${fieldId}-error` : undefined,
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const parsed = customerSchema.safeParse(values);
    if (!parsed.success) {
      const { fieldErrors } = z.flattenError(parsed.error);
      const next: FieldErrors = Object.fromEntries(
        FIELD_ORDER.map((name) => [name, fieldErrors[name]?.[0]]),
      );
      setErrors(next);
      const first = FIELD_ORDER.find((name) => next[name]);
      if (first) fieldRefs.current[first]?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...parsed.data,
          quoteToken: quote.quoteToken,
          vehicle: fare.vehicle,
          model,
          passengers: quote.passengers,
          dateTime,
          payment,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        status?: "confirmed" | "payment_required";
        booking?: Booking;
        emailSent?: boolean;
        checkoutUrl?: string;
        error?: string;
        fallback?: string;
        expired?: boolean;
        fieldErrors?: FieldErrors & Record<string, string[] | undefined>;
      };

      if (data.expired) {
        onExpired();
        return;
      }
      if (!response.ok) {
        setFormError(
          `${data.error || "We could not complete your booking."}${data.fallback ? ` ${data.fallback}.` : ""}`,
        );
        return;
      }
      if (data.status === "payment_required" && data.checkoutUrl) {
        window.location.assign(data.checkoutUrl);
        return;
      }
      if (data.status === "confirmed" && data.booking) {
        onConfirmed(data.booking, data.emailSent !== false);
        return;
      }
      setFormError("We could not complete your booking. Please call or WhatsApp us to book.");
    } catch {
      setFormError("We could not reach our booking system. Please call or WhatsApp us to book.");
    } finally {
      setSubmitting(false);
    }
  }

  const price = formatPrice(fare.price);

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      aria-labelledby={`${id}-title`}
      className="grid grid-cols-1 gap-5"
    >
      <div>
        <h4 id={`${id}-title`} className="font-heading text-lg font-extrabold">
          Your details
        </h4>
        <p className="mt-1 text-sm text-muted-foreground">
          {fare.name}, {price}, {dateTimeLabel}
        </p>
      </div>

      {models.length > 1 && (
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">
            Preferred car <span className="font-normal text-muted-foreground">(optional)</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {["", ...models].map((item) => (
              <label
                key={item || "any"}
                className="inline-flex min-h-11 cursor-pointer items-center rounded-full border bg-background px-4 text-sm font-semibold transition-colors select-none has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring can-hover:hover:not-has-checked:border-foreground/40"
              >
                <input
                  type="radio"
                  name={`${id}-model`}
                  value={item}
                  checked={model === item}
                  onChange={() => setModel(item)}
                  className="sr-only"
                />
                {item || "No preference"}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field id={`${id}-name`} label="Full name" error={errors.name} className="sm:col-span-2">
          <input
            {...inputProps("name")}
            autoComplete="name"
            maxLength={80}
            onChange={(event) => update("name", event.target.value)}
            className={fieldClass}
          />
        </Field>
        <Field id={`${id}-phone`} label="Mobile number" error={errors.phone}>
          <input
            {...inputProps("phone")}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            maxLength={20}
            placeholder="07123 456789"
            onChange={(event) => update("phone", event.target.value)}
            className={fieldClass}
          />
        </Field>
        <Field id={`${id}-email`} label="Email" error={errors.email}>
          <input
            {...inputProps("email")}
            type="email"
            inputMode="email"
            autoComplete="email"
            maxLength={120}
            onChange={(event) => update("email", event.target.value)}
            className={fieldClass}
          />
        </Field>
        <Field id={`${id}-flightNumber`} label="Flight number" optional error={errors.flightNumber}>
          <input
            {...inputProps("flightNumber")}
            autoCapitalize="characters"
            maxLength={10}
            placeholder={airportTrip ? "So we can follow your flight" : "e.g. EZY1234"}
            onChange={(event) => update("flightNumber", event.target.value)}
            className={cn(fieldClass, "uppercase placeholder:normal-case")}
          />
        </Field>
        <Field id={`${id}-notes`} label="Notes for the driver" optional error={errors.notes}>
          <textarea
            {...inputProps("notes")}
            rows={1}
            maxLength={400}
            placeholder="Child seat, extra luggage, door number"
            onChange={(event) => update("notes", event.target.value)}
            className={cn(fieldClass, "field-sizing-content max-h-40 py-3.5")}
          />
        </Field>
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-semibold">How would you like to pay?</legend>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {paymentOptions
            .filter((option) => option.value === "cash" || cardPayments)
            .map(({ value, icon: Icon, hint }) => (
              <label
                key={value}
                className="flex min-h-16 cursor-pointer items-center gap-3 rounded-md border bg-background px-4 py-3 transition-colors select-none has-checked:border-primary has-checked:ring-1 has-checked:ring-primary has-focus-visible:ring-2 has-focus-visible:ring-ring can-hover:hover:not-has-checked:border-foreground/40"
              >
                <input
                  type="radio"
                  name={`${id}-payment`}
                  value={value}
                  checked={payment === value}
                  onChange={() => setPayment(value)}
                  className="size-4 accent-primary"
                />
                <Icon aria-hidden className="size-5 shrink-0 text-muted-foreground" />
                <span className="leading-tight">
                  <span className="block font-semibold">{paymentLabels[value]}</span>
                  <span className="block text-sm text-muted-foreground">{hint}</span>
                </span>
              </label>
            ))}
        </div>
      </fieldset>

      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm font-medium text-destructive"
        >
          <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="flex h-14 w-full items-center justify-center gap-2 rounded-md bg-primary px-7 text-lg font-bold text-primary-foreground transition-colors select-none hover:bg-primary-hover disabled:cursor-progress disabled:opacity-80"
        >
          {submitting
            ? payment === "card"
              ? "Opening secure payment…"
              : "Booking…"
            : payment === "card"
              ? `Pay ${price} and book`
              : `Book now, pay ${price} in cash`}
          {!submitting && <ButtonArrow />}
        </button>
        <p className="flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
          <Lock aria-hidden className="mt-0.5 size-3.5 shrink-0" />
          <span>
            By booking you agree to our{" "}
            <a href="/terms" className="underline underline-offset-2">
              terms
            </a>
            . We use your details only for this journey (
            <a href="/privacy-policy" className="underline underline-offset-2">
              privacy
            </a>
            ).
          </span>
        </p>
      </div>
    </form>
  );
}
