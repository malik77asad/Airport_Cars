import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { Booking } from "./booking";
import { canTakeBookings, notifyBooking } from "./notify";

const booking: Booking = {
  reference: "AC-7K2M9Q",
  pickup: "Liverpool, UK",
  dropoff: "Manchester Airport (MAN), Manchester M90 1QX, UK",
  miles: 36,
  dateTime: "2035-12-25T06:30",
  vehicle: "saloon",
  passengers: 2,
  price: 81.8,
  name: "Sam Taylor",
  phone: "07123 456789",
  email: "sam@example.com",
  flightNumber: "EZY1234",
  payment: "cash",
  paid: false,
};

function configureAll() {
  vi.stubEnv("RESEND_API_KEY", "re_test");
  vi.stubEnv("BOOKING_FROM_EMAIL", "Airport Cars <bookings@example.com>");
  vi.stubEnv("OWNER_EMAIL", "owner@example.com");
  vi.stubEnv("CALLMEBOT_PHONE", "+447402916760");
  vi.stubEnv("CALLMEBOT_API_KEY", "123456");
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("notifyBooking", () => {
  it("emails and WhatsApps the owner, then emails the customer", async () => {
    configureAll();
    const fetchMock = vi.fn<typeof fetch>(async (input) =>
      String(input).includes("callmebot")
        ? new Response("<p>Message queued</p>", { status: 200 })
        : new Response("{}", { status: 200 }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await notifyBooking(booking);

    const calls = fetchMock.mock.calls.map(([input, init]) => ({ url: String(input), init }));
    const whatsapp = calls.find((call) => call.url.includes("callmebot"));
    const emails = calls
      .filter((call) => call.url === "https://api.resend.com/emails")
      .map((call) => JSON.parse(String(call.init?.body)));

    expect(new URL(whatsapp!.url).searchParams.get("text")).toContain("New booking AC-7K2M9Q");
    expect(new URL(whatsapp!.url).searchParams.get("text")).toContain(
      "Price: £81.80, cash to the driver (36 miles)",
    );
    expect(emails).toHaveLength(2);
    expect(emails[0]).toMatchObject({ to: ["owner@example.com"], reply_to: "sam@example.com" });
    expect(emails[0].text).toContain("Flight: EZY1234");
    expect(emails[1]).toMatchObject({ to: ["sam@example.com"] });
    expect(emails[1].subject).toBe("Your Airport Cars booking AC-7K2M9Q");
  });

  it("still succeeds when one owner channel works", async () => {
    configureAll();
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>(async (input) =>
        String(input).includes("callmebot")
          ? new Response("APIKey is invalid", { status: 200 })
          : new Response("{}", { status: 200 }),
      ),
    );
    await expect(notifyBooking(booking)).resolves.toBeUndefined();
  });

  it("fails when no message reached the owner", async () => {
    configureAll();
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("down", { status: 500 })),
    );
    await expect(notifyBooking(booking)).rejects.toThrow("No owner notification could be sent");
  });

  it("refuses online bookings in production when nothing is set up", async () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(canTakeBookings()).toBe(false);
    await expect(notifyBooking(booking)).rejects.toThrow("No owner notification channel");
  });

  it("escapes customer text in the HTML email", async () => {
    configureAll();
    const fetchMock = vi.fn<typeof fetch>(async (input) =>
      String(input).includes("callmebot")
        ? new Response("Message queued", { status: 200 })
        : new Response("{}", { status: 200 }),
    );
    vi.stubGlobal("fetch", fetchMock);
    await notifyBooking({ ...booking, notes: "<script>alert(1)</script>" });
    const ownerEmail = JSON.parse(String(fetchMock.mock.calls[0]![1]?.body));
    expect(ownerEmail.html).not.toContain("<script>");
    expect(ownerEmail.html).toContain("&lt;script&gt;");
  });
});
