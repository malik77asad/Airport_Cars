import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, PlaneLanding } from "lucide-react";

import type { services } from "@/config/content";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

type Service = (typeof services)[number];

/** A picture may have a second version, with its subject in the middle, for the services page. */
const pictures: Record<string, { src: string; largeSrc?: string; position: string }> = {
  "airport-transfers": { src: "/images/aircraft-climb.webp", position: "object-[30%_45%]" },
  "town-to-town": { src: "/images/evening-road.webp", position: "object-[56%_50%]" },
  "group-travel": {
    src: "/vehicles/minibus-dusk.webp",
    largeSrc: "/vehicles/minibus-dusk-centred.webp",
    position: "object-[20%_0%]",
  },
  "executive-corporate": {
    src: "/vehicles/executive-dusk.webp",
    largeSrc: "/vehicles/executive-dusk-centred.webp",
    position: "object-[24%_0%]",
  },
};

/** An arrivals sign, in the site's own colours. */
function ArrivalsSign({ large }: { large?: boolean }) {
  return (
    <div
      className={cn(
        "absolute inset-0 flex justify-center bg-champagne text-ink",
        large ? "items-center" : "items-start",
      )}
    >
      <div
        className={cn(
          "flex flex-col gap-3",
          large ? "w-[62%] lg:gap-6" : "mt-[16%] w-[78%] lg:mt-[22%]",
        )}
      >
        <div className="flex items-center justify-between border-b border-ink/25 pb-3">
          <PlaneLanding strokeWidth={1.25} className="size-9 lg:size-14" />
          <ArrowRight strokeWidth={1.25} className="size-7 lg:size-11" />
        </div>
        <p className="font-heading text-2xl leading-none xl:text-[2.5rem]">Arrivals</p>
        <p className="flex gap-2 text-sm font-bold whitespace-nowrap max-xl:hidden">
          {siteConfig.airport.terminals.map((terminal) => (
            <span key={terminal} className="rounded-full border border-ink/30 px-3 py-1">
              {terminal}
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}

/** A child seat, drawn in one line weight. */
function ChildSeatDrawing({ large }: { large?: boolean }) {
  return (
    <div
      className={cn(
        "absolute inset-0 flex justify-center bg-[#2a2723]",
        large ? "items-center" : "items-start",
      )}
    >
      <svg
        viewBox="0 0 200 220"
        fill="none"
        stroke="var(--brand-champagne)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn("w-auto", large ? "h-[64%]" : "mt-[8%] h-[52%] lg:mt-[13%]")}
      >
        {/* Shell and head wings */}
        <path d="M62 26c10-12 66-12 76 0 8 10 12 34 13 62l2 46c0 10-6 16-16 17H63c-10-1-16-7-16-17l2-46c1-28 5-52 13-62Z" />
        <path d="M62 34c-14 2-22 14-22 30 0 14 6 22 14 24M138 34c14 2 22 14 22 30 0 14-6 22-14 24" />
        {/* Headrest and padding */}
        <path d="M76 40c6-7 42-7 48 0 4 6 4 24 0 30-6 6-42 6-48 0-4-6-4-24 0-30Z" />
        <path d="M70 86c-3 16-4 32-3 46M130 86c3 16 4 32 3 46" />
        {/* Harness */}
        <path d="M86 73c2 22 6 40 12 52M114 73c-2 22-6 40-12 52M100 133v18" />
        <rect x="92" y="122" width="16" height="13" rx="4" />
        {/* Seat front, arm rests and base */}
        <path d="M47 128c-12 2-18 10-18 20v14c0 8 5 12 12 12h118c7 0 12-4 12-12v-14c0-10-6-18-18-20" />
        <path d="M52 174l-6 24c-1 5 2 8 7 8h94c5 0 8-3 7-8l-6-24M70 190h60" />
      </svg>
    </div>
  );
}

/**
 * The picture for a service: a rendered scene or one of the fleet, otherwise a drawn panel. It fills its positioned parent and is decorative, because the service's name is always beside it.
 */
export function ServiceVisual({
  id,
  sizes,
  large,
}: {
  id: string;
  sizes: string;
  /** For the services page, where no text lies over the lower half. */
  large?: boolean;
}) {
  if (id === "meet-and-greet") return <ArrivalsSign large={large} />;
  if (id === "child-seats") return <ChildSeatDrawing large={large} />;
  const picture = pictures[id] ?? pictures["airport-transfers"];
  return (
    <Image
      src={(large && picture.largeSrc) || picture.src}
      alt=""
      fill
      sizes={sizes}
      className={cn("object-cover", large && picture.largeSrc ? "object-center" : picture.position)}
    />
  );
}

/** One tile of the services block on the home page; it opens that service on the services page. */
export function ServiceTile({ service, wide }: { service: Service; wide: boolean }) {
  // The arrivals sign is a light panel, so its words are dark and need no shade behind them.
  const light = service.id === "meet-and-greet";

  return (
    <Link
      href={`/services#${service.id}`}
      className={cn(
        "group relative isolate flex h-72 press flex-col justify-end overflow-hidden rounded-lg p-4.5 transition-[scale] duration-300 motion-reduce:transition-none sm:p-6 lg:h-[27rem] lg:p-7",
        light ? "bg-champagne" : "bg-night on-dark",
        wide ? "max-sm:h-64 sm:h-96" : "sm:h-80",
      )}
    >
      <span
        aria-hidden
        className="absolute inset-0 -z-20 transition-transform duration-1200 ease-out-quart motion-reduce:transition-none can-hover:group-hover:scale-105"
      >
        <ServiceVisual
          id={service.id}
          sizes={
            wide
              ? "(min-width: 1280px) 580px, (min-width: 1024px) 47vw, 100vw"
              : "(min-width: 1280px) 280px, (min-width: 1024px) 24vw, 50vw"
          }
        />
      </span>
      {!light && (
        <span
          aria-hidden
          className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(17_16_15/0.96)_8%,rgb(17_16_15/0.82)_34%,rgb(17_16_15/0)_66%)]"
        />
      )}
      <span className="flex items-end justify-between gap-3">
        <h3 className="font-heading text-xl leading-tight font-normal sm:text-2xl lg:text-[1.625rem]">
          {service.title}
        </h3>
        <ArrowUpRight
          aria-hidden
          strokeWidth={1.5}
          className="mb-0.5 size-5 shrink-0 text-accent transition-transform duration-500 ease-out-quart group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none max-sm:hidden"
        />
      </span>
      <span className="mt-1.5 text-sm leading-snug text-foreground/80 sm:hidden">
        {service.summary}
      </span>
      <span className="mt-2 max-w-md text-[0.9375rem] leading-relaxed text-foreground/80 max-sm:hidden">
        {service.description}
      </span>
    </Link>
  );
}
