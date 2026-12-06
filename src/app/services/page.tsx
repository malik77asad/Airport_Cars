import type { Metadata } from "next";
import { Check } from "lucide-react";

import { FinalCta } from "@/components/final-cta";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/reveal";
import { services } from "@/config/content";
import { siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/utils";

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
        <div className="container-page">
          {services.map(({ id, title, body, tellUs }) => (
            <section
              key={id}
              id={id}
              aria-labelledby={`${id}-heading`}
              className="grid-page gap-y-head py-section not-first:border-t first:pt-0 last:pb-0"
            >
              <Reveal className="col-span-12 lg:col-span-4">
                <h2 id={`${id}-heading`} className="type-h2">
                  {title}
                </h2>
              </Reveal>
              <Reveal className="col-span-12 lg:col-span-7 lg:col-start-6">
                <p className="type-lead">{body}</p>
                <h3 className="mt-8 eyebrow text-muted-foreground">When you book, tell us</h3>
                <ul className="mt-4 border-t">
                  {tellUs.map((item) => (
                    <li key={item} className="flex items-center gap-4 border-b py-4">
                      <Check aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                      {item}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </section>
          ))}
        </div>
      </div>

      <FinalCta />
    </main>
  );
}
