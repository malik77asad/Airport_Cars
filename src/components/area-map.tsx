"use client";

import { useState, type FocusEvent, type PointerEvent } from "react";

import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

/*
 * Where each area lies from the airport, in km east and north, worked out from its real
 * coordinates. The drawing is therefore true in direction and distance; it carries no roads.
 */
const PLACES: Record<string, { label: string; east: number; north: number; anchor?: "end" }> = {
  "manchester-city-centre": { label: "Manchester City Centre", east: 1.8, north: 12.7 },
  salford: { label: "Salford", east: -1.2, north: 13.6, anchor: "end" },
  stockport: { label: "Stockport", east: 8.2, north: 4.8 },
  wilmslow: { label: "Wilmslow", east: 2.8, north: -4.1 },
  altrincham: { label: "Altrincham", east: -5.1, north: 2.5, anchor: "end" },
  didsbury: { label: "Didsbury", east: 2.7, north: 5.7 },
  sale: { label: "Sale", east: -3.3, north: 6.6, anchor: "end" },
  bolton: { label: "Bolton", east: -10.4, north: 23.7 },
};
const SCALE = 20;
const AIRPORT = { x: 316, y: 540 };
const RINGS_KM = [5, 10, 15, 20, 25];

const position = (east: number, north: number) => ({
  x: AIRPORT.x + east * SCALE,
  y: AIRPORT.y - north * SCALE,
});

/** A gently bowed line from a place to the airport, like a flight path on a route map. */
function path(x: number, y: number) {
  const dx = AIRPORT.x - x;
  const dy = AIRPORT.y - y;
  const bow = x < AIRPORT.x ? 0.14 : -0.14;
  return `M${x} ${y}Q${(x + AIRPORT.x) / 2 + dy * bow} ${(y + AIRPORT.y) / 2 - dx * bow} ${AIRPORT.x} ${AIRPORT.y}`;
}

/**
 * The map and the list of areas side by side. Pointing at or tabbing to an area in the list lights
 * its line on the map. The map is decorative (the list says everything it does) and is left out on
 * phones.
 */
export function AreaMap({ children }: { children: React.ReactNode }) {
  const [active, setActive] = useState<string>();
  const follow = (event: PointerEvent | FocusEvent) =>
    setActive((event.target as Element).closest<HTMLElement>("[data-area]")?.dataset.area);

  return (
    <div className="grid gap-x-16 gap-y-8 lg:grid-cols-2 xl:gap-x-20">
      <div
        aria-hidden
        className="overflow-hidden rounded-lg bg-night on-dark max-sm:hidden lg:sticky lg:top-28 lg:self-start"
      >
        <svg viewBox="0 0 620 680" className="mx-auto block w-full max-w-2xl">
          {RINGS_KM.map((km) => (
            <circle
              key={km}
              cx={AIRPORT.x}
              cy={AIRPORT.y}
              r={km * SCALE}
              fill="none"
              stroke="var(--brand-night-line)"
              strokeDasharray="2 7"
              strokeLinecap="round"
              strokeWidth="1.5"
            />
          ))}
          {Object.entries(PLACES).map(([slug, { label, east, north, anchor }]) => {
            const { x, y } = position(east, north);
            const lit = slug === active;
            return (
              <g key={slug}>
                <path
                  d={path(x, y)}
                  fill="none"
                  stroke="var(--brand-champagne)"
                  strokeWidth={lit ? 2.5 : 1.25}
                  className={cn(
                    "transition-[opacity,stroke-width] duration-400 motion-reduce:transition-none",
                    lit ? "opacity-100" : active ? "opacity-20" : "opacity-45",
                  )}
                />
                <circle
                  cx={x}
                  cy={y}
                  r={lit ? 7 : 4.5}
                  fill={lit ? "var(--brand-champagne)" : "#f4f0e7"}
                  className="transition-[r,fill] duration-400 motion-reduce:transition-none"
                />
                <text
                  x={x + (anchor === "end" ? -15 : 15)}
                  y={y + 5.5}
                  textAnchor={anchor ?? "start"}
                  fill="currentColor"
                  className={cn(
                    "text-[17px] font-medium transition-opacity duration-400 motion-reduce:transition-none",
                    active && !lit ? "opacity-45" : "opacity-90",
                  )}
                >
                  {label}
                </text>
              </g>
            );
          })}
          <circle cx={AIRPORT.x} cy={AIRPORT.y} r="19" fill="var(--brand-champagne)" />
          {/* Lucide's plane, turned to point up and to the right. */}
          <path
            transform={`translate(${AIRPORT.x - 10.5} ${AIRPORT.y - 10.5}) scale(0.875)`}
            d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"
            fill="var(--brand-ink)"
          />
          <text
            x={AIRPORT.x - 32}
            y={AIRPORT.y + 38}
            textAnchor="end"
            fill="currentColor"
            className="font-heading text-[24px]"
          >
            {siteConfig.airport.name}
          </text>
        </svg>
      </div>

      <div
        onPointerOver={follow}
        onPointerLeave={() => setActive(undefined)}
        onFocus={follow}
        onBlur={() => setActive(undefined)}
      >
        {children}
      </div>
    </div>
  );
}
