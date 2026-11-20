import { NextRequest, NextResponse } from "next/server";
import * as z from "zod/mini";

import { getMapsProvider } from "@/lib/maps-provider";

export const runtime = "nodejs";

const WINDOW_MS = 60 * 1000;
const REQUEST_LIMIT = 30;
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
const querySchema = z.string().check(z.trim(), z.minLength(3), z.maxLength(100));

function isRateLimited(ip: string) {
  const now = Date.now();
  const bucket = rateBuckets.get(ip);
  if (!bucket || bucket.resetAt <= now) {
    rateBuckets.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  if (bucket.count >= REQUEST_LIMIT) return true;
  bucket.count += 1;
  return false;
}

export async function GET(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many address searches. Please wait a moment." },
      { status: 429, headers: { "Retry-After": "60" } },
    );
  }

  const parsed = querySchema.safeParse(request.nextUrl.searchParams.get("q") || "");
  if (!parsed.success) {
    return NextResponse.json({ suggestions: [] });
  }

  try {
    const suggestions = await getMapsProvider().autocomplete(parsed.data);
    return NextResponse.json({ suggestions });
  } catch (error) {
    console.error("Place autocomplete failed", error);
    return NextResponse.json(
      { error: "Address search is temporarily unavailable." },
      { status: 502 },
    );
  }
}
