import { siteConfig } from "@/config/site";

export { cn } from "cn";

/** Serialises structured data for a JSON-LD script tag; "<" is escaped so it can never close the tag. */
export function toJsonLd(data: Record<string, unknown>) {
  return JSON.stringify(data).replace(/</g, "\u003c");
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
