import "server-only";

/*
 * Cheap, database-free protection for the two API routes that spend the maps provider's daily
 * quota. Everything here lives in the memory of one server instance, so it resets when the
 * instance is recycled and is not shared between instances: it slows abuse down and caps what
 * one instance can spend, it is not a global guarantee.
 */

/**
 * The visitor's IP. On Vercel both headers are set by the platform (an x-forwarded-for sent by
 * the visitor is overwritten), so they cannot be spoofed there; behind another host or proxy the
 * first x-forwarded-for entry is whatever the visitor sent.
 */
export function clientIp(request: Request) {
  return (
    request.headers.get("x-real-ip")?.trim() ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

/**
 * True when a browser sent this request from another website (a form or script on a page that is
 * not ours). Browsers mark such requests with Sec-Fetch-Site and an Origin of the other site;
 * refusing them stops other sites from making bookings in a visitor's name. Requests with neither
 * header (server-to-server calls) are not browser requests and are left to the other checks.
 */
export function isCrossSite(request: Request) {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite === "cross-site" || fetchSite === "same-site") return true;
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host !== request.headers.get("host");
  } catch {
    return true;
  }
}

/** At most `limit` hits per key in each `windowMs`. limit 1 gives a minimum interval. */
export class WindowLimiter {
  private buckets = new Map<string, { count: number; resetAt: number }>();

  constructor(
    private limit: number,
    private windowMs: number,
  ) {}

  /** Counts a hit; true when the key is over its limit (the hit is then not counted). */
  isLimited(key: string, now = Date.now()) {
    const bucket = this.buckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      if (this.buckets.size >= 10_000) this.prune(now);
      this.buckets.set(key, { count: 1, resetAt: now + this.windowMs });
      return false;
    }
    if (bucket.count >= this.limit) return true;
    bucket.count += 1;
    return false;
  }

  private prune(now: number) {
    for (const [key, bucket] of this.buckets) if (bucket.resetAt <= now) this.buckets.delete(key);
    // Still full of live buckets: drop the oldest half rather than grow without bound.
    if (this.buckets.size >= 10_000) {
      let drop = this.buckets.size / 2;
      for (const key of this.buckets.keys()) {
        if (drop-- <= 0) break;
        this.buckets.delete(key);
      }
    }
  }
}

/** A small time-limited cache; the oldest entry goes first once it is full. */
export class TtlCache<V> {
  private entries = new Map<string, { value: V; expiresAt: number }>();

  constructor(
    private ttlMs: number,
    private maxEntries: number,
  ) {}

  get(key: string, now = Date.now()) {
    const entry = this.entries.get(key);
    if (!entry) return undefined;
    if (entry.expiresAt <= now) {
      this.entries.delete(key);
      return undefined;
    }
    return entry.value;
  }

  set(key: string, value: V, now = Date.now()) {
    this.entries.delete(key);
    if (this.entries.size >= this.maxEntries) {
      const oldest = this.entries.keys().next().value;
      if (oldest !== undefined) this.entries.delete(oldest);
    }
    this.entries.set(key, { value, expiresAt: now + this.ttlMs });
  }
}

/** A hard cap on upstream calls per UTC day, for this instance. */
export class DailyBudget {
  private day = "";
  private used = 0;

  constructor(private limit: number) {}

  /** Takes one call from today's budget; false when it is spent. */
  take(now = Date.now()) {
    const today = new Date(now).toISOString().slice(0, 10);
    if (today !== this.day) {
      this.day = today;
      this.used = 0;
    }
    if (this.used >= this.limit) return false;
    this.used += 1;
    return true;
  }
}

/**
 * Reads a request body as text, giving up as soon as it passes `maxBytes`, so a huge body is
 * never buffered whole. Returns null when it is too long.
 */
export async function readLimitedText(request: Request, maxBytes: number) {
  const declared = Number(request.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > maxBytes) return null;
  if (!request.body) return "";

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  return new TextDecoder().decode(Buffer.concat(chunks));
}
