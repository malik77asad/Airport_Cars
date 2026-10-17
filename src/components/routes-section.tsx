import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { areaPath, areas, routes } from "@/config/content";
import { siteConfig } from "@/config/site";

const gbp = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 0,
});

const showFares = routes.some((route) => route.fare !== undefined);
const areaPages = new Map<string, string>(areas.map((area) => [area.slug, areaPath(area.slug)]));

export function RoutesSection() {
  return (
    <section id="routes" aria-labelledby="routes-heading" className="border-t py-16 sm:py-24">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
        <div className="lg:col-span-4">
          <h2
            id="routes-heading"
            className="text-4xl leading-tight tracking-[-0.015em] sm:text-5xl"
          >
            Popular pickup areas
          </h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-muted-foreground">
            Typical road times between these areas and {siteConfig.airport.name}.
          </p>
        </div>

        <div className="lg:col-span-8">
          <table className="w-full text-left">
            <caption className="sr-only">
              Approximate journey times to and from {siteConfig.airport.name}
            </caption>
            <thead>
              <tr className="border-b text-sm text-muted-foreground">
                <th scope="col" className="py-3 pr-4 font-medium">
                  Area
                </th>
                <th scope="col" className="py-3 pr-4 font-medium">
                  Approx. time
                </th>
                {showFares && (
                  <th scope="col" className="py-3 pr-4 font-medium">
                    Fare from
                  </th>
                )}
                <th scope="col" className="py-3">
                  <span className="sr-only">Book</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {routes.map(({ slug, area, approxTime, fare }) => (
                <tr key={slug} className="border-b">
                  <th scope="row" className="py-3 pr-4 font-semibold">
                    {area}
                  </th>
                  <td className="py-3 pr-4 text-muted-foreground tabular-nums">{approxTime}</td>
                  {showFares && (
                    <td className="py-3 pr-4 font-semibold tabular-nums">
                      {fare !== undefined && gbp.format(fare)}
                    </td>
                  )}
                  <td className="py-3 text-right">
                    <Link
                      href={areaPages.get(slug) ?? "/#booking"}
                      className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold whitespace-nowrap underline-offset-4 hover:underline"
                    >
                      {areaPages.has(slug) ? "Journey details" : "Get a price"}
                      <span className="sr-only"> from {area}</span>
                      <ArrowRight aria-hidden className="size-4" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-6 grid gap-1 text-sm text-muted-foreground">
            <p>Journey times are approximate and depend on traffic.</p>
            <p>
              Not listed?{" "}
              <Link
                href="/#booking"
                className="font-semibold text-foreground underline underline-offset-4"
              >
                Enter your address in the booking form.
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
