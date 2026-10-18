import type { Metadata } from "next";

import { siteConfig } from "@/config/site";

export { cn } from "cn";

/** Joins words with non-breaking spaces, so "Terminal 2" never splits across two lines. */
export function noBreak(text: string) {
  return text.replaceAll(" ", "\u00a0");
}

/**
 * Serialises structured data for a JSON-LD script tag. Every "<" becomes the JSON escape
 * \u003c, so no value can close the tag; JSON parsers read it back as "<".
 */
export function toJsonLd(data: Record<string, unknown>) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/**
 * A complete Open Graph block for one page. Next.js replaces the layout's block rather than
 * merging it, so the shared image from app/opengraph-image.tsx is listed here as well.
 */
export function pageOpenGraph(path: string, title: string, description: string) {
  return {
    type: "website" as const,
    locale: siteConfig.locale,
    siteName: siteConfig.name,
    url: path,
    title,
    description,
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: siteConfig.tagline }],
  };
}

/** Title, description, canonical URL and Open Graph block for an inner page. */
export function pageMetadata(path: string, title: string, description: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: pageOpenGraph(path, `${title} | ${siteConfig.name}`, description),
  };
}
