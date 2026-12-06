import { createHmac } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { Booking } from "./booking";
import { bookingFromMetadata, createCheckoutSession, verifyWebhook } from "./stripe";

const booking: Booking = {
  reference: "AC-7K2M9Q",
  pickup: "Liverpool, UK",
  dropoff: "Manchester Airport (MAN), Manchester M90 1QX, UK",
  miles: 36,
  dateTime: "2035-12-25T06:30",
  vehicle: "saloon",
  model: "Toyota Prius",
  passengers: 2,
  price: 81.8,
  name: "Sam Taylor",
  phone: "07123 456789",
  email: "sam@example.com",
  payment: "card",
  paid: false,
};

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

function sign(body: string, secret: string, timestamp: number) {
  const signature = createHmac("sha256", secret).update(`${timestamp}.${body}`).digest("hex");
  return `t=${timestamp},v1=${signature}`;
}

describe("verifyWebhook", () => {
  const secret = "whsec_test";
  const body = JSON.stringify({
    type: "checkout.session.completed",
    data: { object: { id: "cs_test_1" } },
  });

  it("accepts a correctly signed, recent event", () => {
    vi.stubEnv("STRIPE_WEBHOOK_SECRET", secret);
    const now = Date.now();
    expect(verifyWebhook(body, sign(body, secret, Math.floor(now / 1000)), now)?.type).toBe(
      "checkout.session.completed",
    );
  });

  it("refuses a wrong secret, a changed body and an old timestamp", () => {
    vi.stubEnv("STRIPE_WEBHOOK_SECRET", secret);
    const now = Date.now();
    const timestamp = Math.floor(now / 1000);
    expect(verifyWebhook(body, sign(body, "whsec_other", timestamp), now)).toBeNull();
    expect(verifyWebhook(`${body} `, sign(body, secret, timestamp), now)).toBeNull();
    expect(verifyWebhook(body, sign(body, secret, timestamp - 3600), now)).toBeNull();
    expect(verifyWebhook(body, null, now)).toBeNull();
  });
});

describe("createCheckoutSession", () => {
  it("charges the booking price in pence and carries the booking in metadata", async () => {
    vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_123");
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ url: "https://checkout.stripe.com/c/pay/cs_test_1" }), {
        status: 200,
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const url = await createCheckoutSession(booking);

    expect(url).toBe("https://checkout.stripe.com/c/pay/cs_test_1");
    const [input, init] = fetchMock.mock.calls[0]!;
    expect(String(input)).toBe("https://api.stripe.com/v1/checkout/sessions");
    const form = new URLSearchParams(String(init?.body));
    expect(form.get("line_items[0][price_data][unit_amount]")).toBe("8180");
    expect(form.get("line_items[0][price_data][currency]")).toBe("gbp");
    expect(form.get("metadata[reference]")).toBe("AC-7K2M9Q");
    expect(form.get("customer_email")).toBe("sam@example.com");
    expect(form.get("success_url")).toContain(
      "/booking/confirmed?session_id={CHECKOUT_SESSION_ID}",
    );
  });
});

describe("bookingFromMetadata", () => {
  it("reads back the booking it wrote, marked as paid", () => {
    const metadata = Object.fromEntries(
      Object.entries(booking)
        .filter(([key]) => key !== "paid")
        .map(([key, value]) => [key, String(value)]),
    );
    expect(bookingFromMetadata(metadata, true)).toEqual({ ...booking, paid: true });
  });

  it("refuses metadata that is not a booking", () => {
    expect(bookingFromMetadata({ reference: "x", vehicle: "spaceship" }, true)).toBeNull();
    expect(bookingFromMetadata(undefined, true)).toBeNull();
  });
});
