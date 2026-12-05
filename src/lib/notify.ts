import "server-only";

import { siteConfig } from "@/config/site";
import { bookingLines, type Booking } from "@/lib/booking";
import { formatBookingDateTimeForDisplay } from "@/lib/booking-time";
import { RATES } from "@/lib/pricing";

/*
 * Booking messages, sent straight from the server with plain fetch calls (no SDKs):
 * - Email through Resend (https://resend.com): RESEND_API_KEY, BOOKING_FROM_EMAIL (an address on
 *   a domain verified in Resend) and OWNER_EMAIL (where new bookings go; comma-separate several).
 *   The customer gets a confirmation from the same address.
 * - WhatsApp to the owner through CallMeBot (https://www.callmebot.com/blog/free-api-whatsapp-messages/):
 *   CALLMEBOT_PHONE (the owner's number, international format) and CALLMEBOT_API_KEY, which the
 *   owner gets once by messaging CallMeBot from that phone.
 *
 * A booking only counts as made when at least one message reached the owner, so nobody books a
 * car the owner never hears about. In development with nothing configured, the message is printed
 * in the server log instead, so the flow can be tried without accounts.
 */

const RESEND_URL = "https://api.resend.com/emails";
const CALLMEBOT_URL = "https://api.callmebot.com/whatsapp.php";

type Channel = "ownerEmail" | "ownerWhatsApp";

function emailConfig() {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.BOOKING_FROM_EMAIL;
  if (!apiKey || !from) return null;
  const owners = (process.env.OWNER_EMAIL || "")
    .split(",")
    .map((address) => address.trim())
    .filter(Boolean);
  return { apiKey, from, owners };
}

function whatsAppConfig() {
  const phone = process.env.CALLMEBOT_PHONE;
  const apiKey = process.env.CALLMEBOT_API_KEY;
  return phone && apiKey ? { phone, apiKey } : null;
}

/** The owner channels that are set up. Bookings are refused online when there are none. */
export function ownerChannels(): Channel[] {
  const email = emailConfig();
  return [
    ...(email && email.owners.length > 0 ? (["ownerEmail"] as const) : []),
    ...(whatsAppConfig() ? (["ownerWhatsApp"] as const) : []),
  ];
}

/** True when the customer gets a confirmation email. */
export function customerEmailEnabled() {
  return emailConfig() !== null;
}

/** True when a booking can be passed to the owner (or, in development, to the log). */
export function canTakeBookings() {
  return ownerChannels().length > 0 || process.env.NODE_ENV !== "production";
}

function escapeHtml(text: string) {
  return text.replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char,
  );
}

function linesToHtml(intro: string, lines: string[], outro: string) {
  const rows = lines
    .map((line) => {
      const [label, ...rest] = line.split(": ");
      return `<tr><td style="padding:4px 12px 4px 0;color:#5b6475;vertical-align:top">${escapeHtml(label)}</td><td style="padding:4px 0;font-weight:600">${escapeHtml(rest.join(": "))}</td></tr>`;
    })
    .join("");
  return `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#0b1220"><p>${escapeHtml(intro)}</p><table style="border-collapse:collapse">${rows}</table><p>${escapeHtml(outro)}</p></div>`;
}

async function sendEmail(message: {
  to: string[];
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
}) {
  const config = emailConfig();
  if (!config) throw new Error("Email is not configured");
  const response = await fetch(RESEND_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: config.from,
      to: message.to,
      subject: message.subject,
      text: message.text,
      html: message.html,
      ...(message.replyTo ? { reply_to: message.replyTo } : {}),
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Resend failed (${response.status})`);
}

async function sendOwnerWhatsApp(text: string) {
  const config = whatsAppConfig();
  if (!config) throw new Error("WhatsApp is not configured");
  const url = new URL(CALLMEBOT_URL);
  url.searchParams.set("phone", config.phone);
  url.searchParams.set("text", text);
  url.searchParams.set("apikey", config.apiKey);
  const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(15_000) });
  // CallMeBot answers 200 with an HTML page even for a bad key; only "queued"/"sent" means sent.
  const body = await response.text();
  if (!response.ok || !/queued|sent/i.test(body)) {
    throw new Error(`CallMeBot failed (${response.status})`);
  }
}

function ownerMessage(booking: Booking) {
  const lines = bookingLines(booking);
  const title = `New booking ${booking.reference}: ${formatBookingDateTimeForDisplay(booking.dateTime)}`;
  return { title, lines, text: [title, "", ...lines].join("\n") };
}

/**
 * Tells the owner about a new booking on every channel that is set up, then sends the customer
 * their confirmation. Throws when no message reached the owner.
 */
export async function notifyBooking(booking: Booking) {
  const owner = ownerMessage(booking);
  const channels = ownerChannels();

  if (channels.length === 0) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("No owner notification channel is configured");
    }
    console.info(`[development] Booking message (no channels configured):\n${owner.text}`);
    return;
  }

  const results = await Promise.allSettled(
    channels.map((channel) =>
      channel === "ownerEmail"
        ? sendEmail({
            to: emailConfig()?.owners ?? [],
            subject: owner.title,
            text: owner.text,
            html: linesToHtml(
              owner.title,
              owner.lines,
              "Reply to this email to reach the customer.",
            ),
            replyTo: booking.email,
          })
        : sendOwnerWhatsApp(owner.text),
    ),
  );
  results.forEach((result, index) => {
    if (result.status === "rejected") {
      console.error("Owner notification failed", {
        channel: channels[index],
        error: result.reason,
      });
    }
  });
  if (!results.some((result) => result.status === "fulfilled")) {
    throw new Error("No owner notification could be sent");
  }

  // The customer's copy. The booking stands even if this one fails; the owner has the details.
  if (emailConfig()) {
    const intro = `Thank you, ${booking.name.split(" ")[0]}. Your ${RATES[booking.vehicle].name} is booked. Here are your details:`;
    const outro = `Questions or changes? Call or WhatsApp ${siteConfig.contact.phone.display} and quote ${booking.reference}.`;
    const lines = bookingLines(booking);
    try {
      await sendEmail({
        to: [booking.email],
        subject: `Your ${siteConfig.name} booking ${booking.reference}`,
        text: [intro, "", ...lines, "", outro].join("\n"),
        html: linesToHtml(intro, lines, outro),
      });
    } catch (error) {
      console.error("Customer confirmation email failed", { error });
    }
  }
}
