import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { AreaMap } from "@/components/area-map";
import { ArrowLink } from "@/components/arrow-link";
import { RevealItem, RevealList } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { areaPath, areas, routes } from "@/config/content";
import { siteConfig } from "@/config/site";
import { buildAreaWhatsAppUrl } from "@/lib/booking-search";

const gbp = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 0,
});

const areaPages = new Map<string, string>(areas.map((area) => [area.slug, areaPath(area.slug)]));

const rowClass =
  "group flex min-h-19 press items-center gap-3 py-3.5 sm:gap-4 transition-[color,scale] duration-300 hover:text-accent active:text-accent motion-reduce:transition-none";
const arrowClass =
  "size-5 shrink-0 text-accent transition-transform duration-500 ease-out-quart motion-reduce:transition-none";

/**
 * Every pickup area with its usual drive time, beside a map of where they lie. Areas with their
 * own page link to it; the rest open a WhatsApp quote request that names the area.
 */
export function AreaGrid({ notListed }: { notListed: React.ReactNode }) {
  return (
    <AreaMap>
      <RevealList className="border-b">
        {routes.map(({ slug, area, approxTime, fare }) => {
          const page = areaPages.get(slug);
          const content = (
            <>
              <span className="min-w-0 flex-1">
                <span className="block font-heading text-xl leading-snug sm:text-2xl">{area}</span>
                <span className="block text-sm whitespace-nowrap text-muted-foreground">
                  {page ? "Journey details" : "Ask on WhatsApp"}
                </span>
              </span>
              <span className="text-right text-sm font-medium text-foreground tabular-nums sm:text-[0.9375rem]">
                About {approxTime}
                {fare !== undefined && `, from ${gbp.format(fare)}`}
              </span>
              {page ? (
                <ArrowRight
                  aria-hidden
                  strokeWidth={1.5}
                  className={`${arrowClass} group-hover:translate-x-1`}
                />
              ) : (
                <ArrowUpRight
                  aria-hidden
                  strokeWidth={1.5}
                  className={`${arrowClass} group-hover:translate-x-0.5 group-hover:-translate-y-0.5`}
                />
              )}
            </>
          );

          return (
            <RevealItem key={slug} className="border-t">
              {page ? (
                <Link href={page} data-area={slug} className={rowClass}>
                  {content}
                </Link>
              ) : (
                <a
                  href={buildAreaWhatsAppUrl(area)}
                  data-area={slug}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={rowClass}
                >
                  {content}
                </a>
              )}
            </RevealItem>
          );
        })}
      </RevealList>

      <div className="mt-6 text-sm text-muted-foreground">
        <p>Times are approximate and depend on traffic.</p>
        <p>{notListed}</p>
      </div>
    </AreaMap>
  );
}

export function AreasSection() {
  return (
    <section id="areas" aria-labelledby="areas-heading" className="bg-subtle section-y">
      <div className="container-page">
        <SectionHeading id="areas-heading" title="Where we pick up.">
          <p className="max-w-md type-lead text-muted-foreground">
            Popular areas and the usual drive to {siteConfig.airport.name}.
          </p>
          <ArrowLink href="/areas" className="mt-3">
            All areas
          </ArrowLink>
        </SectionHeading>

        <div className="mt-head">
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
      </div>
    </section>
  );
}
