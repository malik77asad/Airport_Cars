import { createHmac } from "node:crypto";

import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { notifyMock } = vi.hoisted(() => ({ notifyMock: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/notify", () => ({ notifyBooking: notifyMock }));

vi.stubEnv("STRIPE_WEBHOOK_SECRET", "whsec_test");

import { POST } from "./route";

const metadata = {
  reference: "AC-7K2M9Q",
  pickup: "Liverpool, UK",
  dropoff: "Manchester Airport (MAN), Manchester M90 1QX, UK",
  miles: "36",
  dateTime: "2035-12-25T06:30",
  vehicle: "saloon",
  passengers: "2",
  price: "81.8",
  name: "Sam Taylor",
  phone: "07123 456789",
  email: "sam@example.com",
  payment: "card",
};

function paidEvent(id: string, amountTotal: number) {
  return JSON.stringify({
    type: "checkout.session.completed",
    data: {
      object: { id, payment_status: "paid", amount_total: amountTotal, currency: "gbp", metadata },
    },
  });
}

function webhook(body: string) {
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = createHmac("sha256", "whsec_test").update(`${timestamp}.${body}`).digest("hex");
  return new NextRequest("http://localhost/api/stripe/webhook", {
    method: "POST",
    headers: { "stripe-signature": `t=${timestamp},v1=${signature}` },
    body,
  });
}

beforeEach(() => {
  notifyMock.mockReset().mockResolvedValue(undefined);
});

describe("POST /api/stripe/webhook", () => {
  it("tells the owner once about a paid booking, even when Stripe sends it twice", async () => {
    const body = paidEvent("cs_test_once", 8180);
    expect((await POST(webhook(body))).status).toBe(200);
    expect((await POST(webhook(body))).status).toBe(200);
    expect(notifyMock).toHaveBeenCalledTimes(1);
    expect(notifyMock.mock.calls[0][0]).toMatchObject({ reference: "AC-7K2M9Q", paid: true });
  });

  it("does not announce a payment that differs from the booking price", async () => {
    expect((await POST(webhook(paidEvent("cs_test_short", 100)))).status).toBe(200);
    expect(notifyMock).not.toHaveBeenCalled();
  });

  it("refuses an unsigned event", async () => {
    const request = new NextRequest("http://localhost/api/stripe/webhook", {
      method: "POST",
      body: paidEvent("cs_test_forged", 8180),
    });
    expect((await POST(request)).status).toBe(400);
    expect(notifyMock).not.toHaveBeenCalled();
  });

  it("asks Stripe to retry when the owner could not be told", async () => {
    notifyMock.mockRejectedValueOnce(new Error("email down"));
    const body = paidEvent("cs_test_retry", 8180);
    expect((await POST(webhook(body))).status).toBe(500);
    expect((await POST(webhook(body))).status).toBe(200);
    expect(notifyMock).toHaveBeenCalledTimes(2);
  });
});
