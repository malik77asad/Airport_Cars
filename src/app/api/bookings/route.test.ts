import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { notifyMock, checkoutMock } = vi.hoisted(() => ({
  notifyMock: vi.fn(),
  checkoutMock: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/notify", () => ({
  canTakeBookings: () => true,
  customerEmailEnabled: () => true,
  notifyBooking: notifyMock,
}));
vi.mock("@/lib/stripe", () => ({
  cardPaymentsEnabled: () => process.env.STRIPE_SECRET_KEY === "sk_test_on",
  createCheckoutSession: checkoutMock,
}));

vi.stubEnv("BOOKING_SIGNING_SECRET", "test-only-signing-material");

import { formatBookingDateTime } from "@/lib/booking-search";
import { signQuote } from "@/lib/place-token";

import { POST } from "./route";

const quoteToken = signQuote({
  pickup: "Liverpool, UK",
  dropoff: "Manchester Airport (MAN), Manchester M90 1QX, UK",
  miles: 36,
  durationSeconds: 2640,
});

const validBooking = {
  quoteToken,
  vehicle: "saloon",
  model: "Toyota Prius",
  passengers: 2,
  // A month ahead, on the quarter hour.
  dateTime: `${formatBookingDateTime(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)).slice(0, 14)}30`,
  name: "Sam Taylor",
  phone: "07123 456789",
  email: "sam@example.com",
  flightNumber: "ezy1234",
  notes: "",
  payment: "cash",
};

let ipCounter = 0;
function request(body: unknown) {
  ipCounter += 1;
  return new NextRequest("http://localhost/api/bookings", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": `203.0.113.${ipCounter}` },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  notifyMock.mockReset().mockResolvedValue(undefined);
  checkoutMock.mockReset().mockResolvedValue("https://checkout.stripe.com/c/pay/cs_test_123");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.stubEnv("BOOKING_SIGNING_SECRET", "test-only-signing-material");
});

describe("POST /api/bookings, cash", () => {
  it("confirms the booking, prices it from the signed quote and tells the owner", async () => {
    const response = await POST(request(validBooking));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.status).toBe("confirmed");
    expect(data.booking).toMatchObject({
      pickup: "Liverpool, UK",
      miles: 36,
      price: 81.8,
      vehicle: "saloon",
      model: "Toyota Prius",
      flightNumber: "EZY1234",
      payment: "cash",
      paid: false,
    });
    expect(data.booking.reference).toMatch(/^AC-[A-Z2-9]{6}$/);
    expect(notifyMock).toHaveBeenCalledWith(data.booking);
  });

  it("ignores any price the browser sends", async () => {
    const response = await POST(request({ ...validBooking, price: 1 }));
    // The schema strips unknown keys; the price still comes from the quote.
    const data = await response.json();
    expect(data.booking.price).toBe(81.8);
  });

  it("asks for a fresh price when the quote was changed or is too old", async () => {
    const old = signQuote(
      { pickup: "Liverpool, UK", dropoff: "Leeds, UK", miles: 1 },
      Date.now() - 3 * 60 * 60 * 1000,
    );
    // A different body (miles changed) with the original signature.
    const [body, signature] = quoteToken.split(".");
    const cheaper = Buffer.from(
      JSON.stringify({ ...JSON.parse(Buffer.from(body, "base64url").toString()), miles: 1 }),
    ).toString("base64url");
    const tokens = [`${quoteToken}x`, `${cheaper}.${signature}`, old];
    for (const token of tokens) {
      const response = await POST(request({ ...validBooking, quoteToken: token }));
      expect(response.status).toBe(409);
      expect(await response.json()).toMatchObject({ expired: true });
    }
    expect(notifyMock).not.toHaveBeenCalled();
  });

  it("refuses more passengers than the car seats, and cars outside the class", async () => {
    const crowded = await POST(request({ ...validBooking, vehicle: "executive", passengers: 4 }));
    expect(crowded.status).toBe(400);
    const wrongModel = await POST(request({ ...validBooking, model: "Rolls-Royce Phantom" }));
    expect(wrongModel.status).toBe(400);
    expect(notifyMock).not.toHaveBeenCalled();
  });

  it("refuses every kind of wrong booking and tells nobody", async () => {
    const wrong: Record<string, unknown>[] = [
      { vehicle: "limousine" },
      { vehicle: "" },
      { passengers: 0 },
      { passengers: 9 },
      { passengers: 2.5 },
      { passengers: "2" },
      { payment: "free" },
      { payment: "" },
      { dateTime: "2020-01-01T12:00" },
      { dateTime: "2099-01-01T12:00" },
      { dateTime: "tomorrow" },
      { name: "12345" },
      { name: "" },
      { phone: "0000000000" },
      { phone: "call me" },
      { email: "sam@example" },
      { flightNumber: "1234" },
      { notes: "x".repeat(401) },
      { quoteToken: "" },
      { quoteToken: "not-a-token-at-all" },
      { model: "x".repeat(61) },
    ];
    for (const change of wrong) {
      const response = await POST(request({ ...validBooking, ...change }));
      expect(response.status, JSON.stringify(change)).toBeGreaterThanOrEqual(400);
      expect(response.status, JSON.stringify(change)).toBeLessThan(500);
    }
    for (const field of [
      "quoteToken",
      "vehicle",
      "passengers",
      "dateTime",
      "name",
      "phone",
      "email",
      "payment",
    ]) {
      const missing: Record<string, unknown> = { ...validBooking };
      delete missing[field];
      const response = await POST(request(missing));
      expect(response.status, `without ${field}`).toBeGreaterThanOrEqual(400);
    }
    expect(notifyMock).not.toHaveBeenCalled();
    expect(checkoutMock).not.toHaveBeenCalled();
  });

  it("refuses a quote signed with someone else's key", async () => {
    vi.stubEnv("BOOKING_SIGNING_SECRET", "a-different-secret-entirely");
    const foreign = signQuote({ pickup: "A", dropoff: "B", miles: 1 });
    vi.stubEnv("BOOKING_SIGNING_SECRET", "test-only-signing-material");
    const response = await POST(request({ ...validBooking, quoteToken: foreign }));
    expect(response.status).toBe(409);
    expect(notifyMock).not.toHaveBeenCalled();
  });

  it("prices each class from the same signed miles", async () => {
    const prices: Record<string, number> = {
      saloon: 81.8,
      estate: 89.4,
      executive: 104.6,
      minibus: 125,
    };
    for (const [vehicle, price] of Object.entries(prices)) {
      const response = await POST(
        request({ ...validBooking, vehicle, model: "", passengers: 1, price: 0.01 }),
      );
      expect((await response.json()).booking.price, vehicle).toBe(price);
    }
  });

  it("refuses missing contact details with a message per field", async () => {
    const response = await POST(request({ ...validBooking, phone: "123", email: "nope" }));
    const data = await response.json();
    expect(response.status).toBe(400);
    expect(data.fieldErrors.phone).toBeDefined();
    expect(data.fieldErrors.email).toBeDefined();
  });

  it("fails the booking when no message reached the owner", async () => {
    notifyMock.mockRejectedValueOnce(new Error("No owner notification could be sent"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const response = await POST(request(validBooking));
    expect(response.status).toBe(502);
  });
});

describe("POST /api/bookings, card", () => {
  it("is refused while card payments are not set up", async () => {
    const response = await POST(request({ ...validBooking, payment: "card" }));
    expect(response.status).toBe(400);
    expect(checkoutMock).not.toHaveBeenCalled();
  });

  it("opens a Stripe checkout and waits for payment before telling the owner", async () => {
    vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_on");
    const response = await POST(request({ ...validBooking, payment: "card" }));
    const data = await response.json();

    expect(data).toEqual({
      status: "payment_required",
      checkoutUrl: "https://checkout.stripe.com/c/pay/cs_test_123",
    });
    expect(checkoutMock).toHaveBeenCalledWith(
      expect.objectContaining({ price: 81.8, payment: "card", paid: false }),
    );
    expect(notifyMock).not.toHaveBeenCalled();
  });
});

describe("POST /api/bookings from another website", () => {
  it("refuses a booking sent by a page on another site", async () => {
    const crossSite = new NextRequest("http://localhost/api/bookings", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        origin: "https://evil.example",
        "sec-fetch-site": "cross-site",
        "x-forwarded-for": "198.51.100.7",
      },
      body: JSON.stringify(validBooking),
    });
    const response = await POST(crossSite);
    expect(response.status).toBe(403);
    expect(notifyMock).not.toHaveBeenCalled();
  });

  it("accepts the same booking from our own page", async () => {
    const sameOrigin = new NextRequest("http://localhost/api/bookings", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        host: "localhost",
        origin: "http://localhost",
        "sec-fetch-site": "same-origin",
        "x-forwarded-for": "198.51.100.8",
      },
      body: JSON.stringify(validBooking),
    });
    const response = await POST(sameOrigin);
    expect(response.status).toBe(200);
  });
});
