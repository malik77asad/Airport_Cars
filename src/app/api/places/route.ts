import { NextRequest, NextResponse } from "next/server";
import * as z from "zod/mini";

import { searchProvider, type PlaceSuggestion } from "@/lib/maps-provider";
import { signPlace } from "@/lib/place-token";
import { clientIp, DailyBudget, isCrossSite, TtlCache, WindowLimiter } from "@/lib/request-guard";

export const runtime = "nodejs";

/*
 * Quota protection (see request-guard for its limits): 30 searches a minute per visitor, the
 * same search answered from a 6-hour cache, and at most 800 upstream searches a day per server
 * instance, below OpenRouteService's free daily allowance. Google's own free share is kept in
 * maps-provider (searchProvider).
 */
const perVisitor = new WindowLimiter(30, 60 * 1000);
const cache = new TtlCache<PlaceSuggestion[]>(6 * 60 * 60 * 1000, 500);
const dailyBudget = new DailyBudget(800);

const querySchema = z.string().check(z.trim(), z.minLength(3), z.maxLength(100));
// Google bills a typing session (several searches, then one route) as one; any UUID will do.
const SESSION_TOKEN = /^[\w-]{16,64}$/;

/**
 * Each suggestion with a token proving its coordinates came from this search. A label the
 * provider returns twice ("Leeds, England, United Kingdom" as both town and district) is shown
 * once: two identical rows give the visitor nothing to choose between. The first, best match stays.
 */
function withTokens(suggestions: PlaceSuggestion[]) {
  const seen = new Set<string>();
  return suggestions.flatMap((place) => {
    const label = place.label.trim();
    if (seen.has(label.toLowerCase())) return [];
    seen.add(label.toLowerCase());
    return [{ id: place.id, label, ref: place.ref, token: signPlace(label, place.ref) }];
  });
}

export async function GET(request: NextRequest) {
  // Other sites may not spend the address-search quota through their visitors' browsers.
  if (isCrossSite(request)) return NextResponse.json({ suggestions: [] }, { status: 403 });
  if (perVisitor.isLimited(clientIp(request))) {
    return NextResponse.json(
      { error: "Too many address searches. Please wait a moment." },
      { status: 429, headers: { "Retry-After": "60" } },
    );
  }

  const parsed = querySchema.safeParse(request.nextUrl.searchParams.get("q") || "");
  if (!parsed.success) {
    return NextResponse.json({ suggestions: [] });
  }

  const cacheKey = parsed.data.toLowerCase().replace(/\s+/g, " ");
  const cached = cache.get(cacheKey);
  if (cached) return NextResponse.json({ suggestions: withTokens(cached) });

  const provider = dailyBudget.take() ? searchProvider() : null;
  if (!provider) {
    console.error("Place autocomplete daily budget spent on this instance");
    return NextResponse.json(
      { error: "Address search is busy right now. Call or WhatsApp us for a quote." },
      { status: 503 },
    );
  }

  try {
    const session = request.nextUrl.searchParams.get("s") || "";
    const suggestions = await provider.autocomplete(
      parsed.data,
      SESSION_TOKEN.test(session) ? session : undefined,
    );
    cache.set(cacheKey, suggestions);
    return NextResponse.json({ suggestions: withTokens(suggestions) });
  } catch (error) {
    console.error("Place autocomplete failed", error);
    return NextResponse.json(
      { error: "Address search is temporarily unavailable." },
      { status: 502 },
    );
  }
}
