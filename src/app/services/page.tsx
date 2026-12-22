import type { Metadata } from "next";
import { Check } from "lucide-react";

import { FinalCta } from "@/components/final-cta";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/reveal";
import { ServiceVisual } from "@/components/service-visual";
import { services } from "@/config/content";
import { siteConfig } from "@/config/site";
import { cn, pageMetadata } from "@/lib/utils";

export const metadata: Metadata = pageMetadata(
  "/services",
  "Airport Transfers and Taxi Services",
  `Airport transfers to and from ${siteConfig.airport.name}, town-to-town taxis, meet and greet, child seats, group travel and executive cars, with the price shown before you book.`,
);

export default function ServicesPage() {
  return (
    <main id="main" className="flex-1">
      <PageHero
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
        ]}
        title="To the airport, across town, or to the next city."
        lead="Airport transfers, town-to-town trips, meet and greet, child seats, group travel and executive cars, all with the price shown before you book."
      />

      <div className="section-y">
        <div className="container-page grid gap-18 lg:gap-32">
          {services.map(({ id, title, body, tellUs }, index) => {
            const imageFirst = index % 2 === 0;
            return (
              <section
                key={id}
                id={id}
                aria-labelledby={`${id}-heading`}
                className="grid-page scroll-mt-8 gap-y-7 lg:items-center"
              >
                <Reveal
                  fade={index !== 0}
                  className={cn(
                    "col-span-12 lg:col-span-6 lg:row-start-1",
                    imageFirst ? "lg:col-start-1" : "lg:col-start-7",
                  )}
                >
                  <div
                    aria-hidden
                    className="relative h-64 overflow-hidden rounded-lg bg-night sm:h-96 lg:h-[34rem]"
                  >
                    <ServiceVisual
                      id={id}
                      large
                      sizes="(min-width: 1280px) 580px, (min-width: 1024px) 46vw, 100vw"
                    />
                  </div>
                </Reveal>
                <Reveal
                  className={cn(
                    "col-span-12 lg:col-span-5 lg:row-start-1",
                    imageFirst ? "lg:col-start-8" : "lg:col-start-1",
                  )}
                >
                  <h2 id={`${id}-heading`} className="type-h2">
                    {title}
                  </h2>
                  <p className="mt-5 type-lead text-muted-foreground">{body}</p>
                  <h3 className="mt-8 font-heading text-xl font-normal">When you book, tell us</h3>
                  <ul className="mt-4 border-t">
                    {tellUs.map((item) => (
                      <li key={item} className="flex items-center gap-4 border-b py-4">
                        <Check
                          aria-hidden
                          strokeWidth={1.5}
                          className="size-5 shrink-0 text-accent"
                        />
                        {item}
                      </li>
                    ))}
                  </ul>
                </Reveal>
              </section>
            );
          })}
        </div>
      </div>

      <FinalCta />
    </main>
  );
}
