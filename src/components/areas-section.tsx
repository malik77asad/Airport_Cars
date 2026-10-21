import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { ArrowLink } from "@/components/arrow-link";
import { Reveal, RevealItem, RevealList } from "@/components/reveal";
import { areaPath, areas, routes } from "@/config/content";
import { siteConfig } from "@/config/site";
import { buildAreaWhatsAppUrl } from "@/lib/booking-search";

const gbp = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 0,
});

const areaPages = new Map<string, string>(areas.map((area) => [area.slug, areaPath(area.slug)]));

/*
 * Decorative only: the same names follow as real links, so screen readers skip the marquee. Shown
 * from lg only; phones get the area chips instead, so nothing animates there.
 */
function AreaMarquee() {
  const track = (
    <ul className="flex shrink-0 marquee-track items-center gap-8 pr-8 lg:gap-12 lg:pr-12">
      {routes.map(({ slug, area }) => (
        <li key={slug} className="flex items-center gap-8 whitespace-nowrap lg:gap-12">
          {area}
          <span className="size-2 rounded-full bg-accent" />
        </li>
      ))}
    </ul>
  );

  return (
    <div
      aria-hidden
      className="marquee hidden overflow-hidden border-y py-6 font-heading type-h2 font-bold text-foreground/90 lg:flex"
    >
      {track}
      {track}
    </div>
  );
}

/* A swipeable row of chips, one per area page, with the usual drive time. Below lg only. */
function AreaChips() {
  return (
    <ul className="-mx-gutter no-scrollbar flex gap-2 overflow-x-auto px-gutter lg:hidden">
      {areas.map(({ slug, area, approxTime }) => (
        <li key={slug} className="shrink-0">
          <Link
            href={areaPath(slug)}
            className="flex min-h-12 press items-center gap-2 rounded-full bg-night px-4 text-sm font-bold whitespace-nowrap text-white transition-[background-color,scale] duration-300 active:bg-night/85 motion-reduce:transition-none"
          >
            {area}
            <span className="font-medium text-(--brand-night-muted)">{approxTime}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

const tileClass =
  "group flex h-full press flex-col justify-between gap-3 py-4 transition-[color,scale] duration-300 hover:text-accent active:text-accent motion-reduce:transition-none sm:gap-6 sm:py-6";

/**
 * Every pickup area with its usual drive time. Areas with their own page link to it; the rest
 * open a WhatsApp quote request that names the area.
 */
export function AreaGrid({ notListed }: { notListed: React.ReactNode }) {
  return (
    <>
      {/* Phones: a two-column grid of small cards. From sm: hairline tiles. */}
      <RevealList className="grid grid-cols-2 gap-3 sm:gap-0 sm:border-t lg:grid-cols-4">
        {routes.map(({ slug, area, approxTime, fare }) => {
          const page = areaPages.get(slug);
          const content = (
            <>
              <span>
                <span className="block font-heading text-base leading-snug font-extrabold sm:type-h3">
                  {area}
                </span>
                <span className="mt-1 block text-sm text-muted-foreground sm:mt-2">
                  About {approxTime}
                  {fare !== undefined && `, from ${gbp.format(fare)}`}
                </span>
              </span>
              <span className="flex items-center justify-end text-sm font-semibold text-accent sm:justify-between sm:text-current">
                <span className="link-underline max-sm:sr-only">
                  {page ? "Journey details" : "Ask on WhatsApp"}
                </span>
                <ArrowUpRight
                  aria-hidden
                  className="size-5 transition-transform duration-300 ease-out-quart group-hover:translate-x-1 group-hover:-translate-y-1 motion-reduce:transition-none"
                />
              </span>
            </>
          );

          return (
            <RevealItem
              key={slug}
              className="rounded-lg border bg-card px-4 shadow-heavy sm:rounded-none sm:border-0 sm:border-b sm:bg-transparent sm:px-0 sm:pr-6 sm:shadow-none sm:even:border-l sm:even:pl-6 lg:border-l lg:pl-6 lg:nth-[4n+1]:border-l-0 lg:nth-[4n+1]:pl-0"
            >
              {page ? (
                <Link href={page} className={tileClass}>
                  {content}
                </Link>
              ) : (
                <a
                  href={buildAreaWhatsAppUrl(area)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={tileClass}
                >
                  {content}
                </a>
              )}
            </RevealItem>
          );
        })}
      </RevealList>

      <div className="mt-8 flex flex-col gap-2 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>Times are approximate and depend on traffic.</p>
        <p>{notListed}</p>
      </div>
    </>
  );
}

export function AreasSection() {
  return (
    <section id="areas" aria-labelledby="areas-heading" className="section-y">
      <div className="container-page">
        <Reveal className="grid-page gap-y-5 lg:items-end">
          <div className="col-span-12 lg:col-span-7">
            <p className="badge">Areas</p>
            <h2 id="areas-heading" className="mt-4 type-h2">
              Where we pick up.
            </h2>
          </div>
          <div className="col-span-12 lg:col-span-4 lg:col-start-9">
            <p className="max-w-md type-lead text-muted-foreground">
              Popular areas and the usual drive to {siteConfig.airport.name}.
            </p>
            <ArrowLink href="/areas" className="mt-4">
              All areas
            </ArrowLink>
          </div>
        </Reveal>
      </div>

      <div className="container-page mt-head lg:hidden">
        <AreaChips />
      </div>
      <div className="mt-head hidden lg:block">
        <AreaMarquee />
      </div>

      <div className="container-page mt-head">
        <AreaGrid
          notListed={
            <>
              Not listed?{" "}
              <Link
                href="/#booking"
                className="inline-flex min-h-12 items-center font-semibold text-accent"
              >
                <span className="link-underline">Put your address in the booking form.</span>
              </Link>
            </>
          }
        />
      </div>
    </section>
  );
}
