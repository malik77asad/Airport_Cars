import { useId } from "react";

import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

type LogoVariant = "auto" | "light" | "dark" | "white" | "ink";

type LogoProps = {
  variant?: LogoVariant;
  showWordmark?: boolean;
  layout?: "horizontal" | "stacked";
  className?: string;
};

/*
 * The mark is one continuous stroke: the front of a car, up over a long roofline, down to the
 * boot, then away to the right as an aeroplane, whose wing and fin are the only filled shapes.
 * The shorter line below is the road; it stops before the plane. Exported so the favicon, the
 * Apple touch icon and the Open Graph image all draw the same geometry.
 */
export const LOGO_VIEW_BOX = "0 0 128 64";
export const LOGO_CAR_TO_PLANE =
  "M9 39.5C19 39.5 25 38.5 31 37C36.5 35.5 40 26 49 25.5L59 25.5C65 25.5 68 31.5 74 35.5C78.2 38.3 85.3 32.9 92 29.5L118.7 15.9";
export const LOGO_ROAD = "M10 53C26 50 50 49.5 76 52";
export const LOGO_PLANE_TRANSFORM = "translate(92 29.5) rotate(-27)";
export const LOGO_PLANE_FIN = "1.5,-10.5 7,-2 0,-2";
export const LOGO_PLANE_WING = "20,1.5 12.5,10.5 6,12 11,1.5";
export const LOGO_STROKE = 7.5;
export const LOGO_ROAD_STROKE = 4.5;

/* Bright blue for the road and the start of the line; the site's electric blue carries the plane. */
const BRIGHT = "#60A5FA";
const ELECTRIC = "#1F5EFF";
const INK = "#0B1220";

type Palette = { from: string; to: string; road: string; wordmark: string };

/*
 * "auto" follows the theme tokens, so one lockup works on the white canvas and inside on-dark
 * bands; the fixed variants are for the icons and the Open Graph image, which cannot read them.
 */
const PALETTES: Record<LogoVariant, Palette> = {
  auto: { from: BRIGHT, to: "var(--accent)", road: BRIGHT, wordmark: "var(--foreground)" },
  light: { from: BRIGHT, to: ELECTRIC, road: BRIGHT, wordmark: INK },
  dark: { from: ELECTRIC, to: BRIGHT, road: BRIGHT, wordmark: "#FFFFFF" },
  white: { from: "#FFFFFF", to: "#FFFFFF", road: "#FFFFFF", wordmark: "#FFFFFF" },
  ink: { from: INK, to: INK, road: INK, wordmark: INK },
};

function LogoMark({
  palette,
  className,
  label,
}: {
  palette: Palette;
  className?: string;
  label?: string;
}) {
  const gradientId = useId();

  return (
    <svg
      viewBox={LOGO_VIEW_BOX}
      className={cn("block shrink-0", className)}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      <defs>
        <linearGradient
          id={gradientId}
          x1="9"
          y1="39.5"
          x2="119"
          y2="16"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor={palette.from} />
          <stop offset="1" stopColor={palette.to} />
        </linearGradient>
      </defs>
      <path
        d={LOGO_ROAD}
        fill="none"
        stroke={palette.road}
        strokeWidth={LOGO_ROAD_STROKE}
        strokeLinecap="round"
      />
      <path
        d={LOGO_CAR_TO_PLANE}
        fill="none"
        stroke={`url(#${gradientId})`}
        strokeWidth={LOGO_STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g transform={LOGO_PLANE_TRANSFORM} fill={`url(#${gradientId})`}>
        <polygon points={LOGO_PLANE_FIN} />
        <polygon points={LOGO_PLANE_WING} />
      </g>
    </svg>
  );
}

/**
 * A quiet, decorative copy of the mark for big empty areas: one colour (the current text colour,
 * so the caller picks it and its opacity), no gradient, no glow, no shadow. Hidden from screen
 * readers, and inline, so it costs no network request. The opacity is set on the whole svg, so
 * where the line meets the wing it does not double up.
 */
export function LogoWatermark({ className }: { className?: string }) {
  return (
    <svg
      viewBox={LOGO_VIEW_BOX}
      aria-hidden
      focusable="false"
      fill="none"
      className={cn("block aspect-[2/1] h-auto", className)}
    >
      <path
        d={LOGO_ROAD}
        stroke="currentColor"
        strokeWidth={LOGO_ROAD_STROKE}
        strokeLinecap="round"
      />
      <path
        d={LOGO_CAR_TO_PLANE}
        stroke="currentColor"
        strokeWidth={LOGO_STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g transform={LOGO_PLANE_TRANSFORM} fill="currentColor">
        <polygon points={LOGO_PLANE_FIN} />
        <polygon points={LOGO_PLANE_WING} />
      </g>
    </svg>
  );
}

export function Logo({
  variant = "auto",
  showWordmark = true,
  layout = "horizontal",
  className,
}: LogoProps) {
  const palette = PALETTES[variant];

  if (!showWordmark) {
    return (
      <LogoMark palette={palette} label={siteConfig.name} className={cn("h-8 w-16", className)} />
    );
  }

  const stacked = layout === "stacked";

  return (
    <span
      role="img"
      aria-label={siteConfig.name}
      className={cn(
        "inline-flex text-2xl leading-none",
        stacked ? "flex-col items-center gap-[0.22em]" : "items-center gap-[0.3em]",
        className,
      )}
    >
      <LogoMark palette={palette} className="h-[1.45em] w-[2.9em]" />
      <span
        className="font-heading font-semibold tracking-[0.01em] whitespace-nowrap"
        style={{ color: palette.wordmark }}
      >
        {siteConfig.name}
      </span>
    </span>
  );
}
