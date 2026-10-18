import type { Metadata } from "next";
import { Check } from "lucide-react";

import { FinalCta } from "@/components/final-cta";
import { MobileCtaBar } from "@/components/mobile-cta-bar";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/reveal";
import { services } from "@/config/content";
import { siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/utils";

export const metadata: Metadata = pageMetadata(
  "/services",
  "Airport Transfers and Taxi Services",
  `Airport transfers, meet and greet, child seats, group travel and executive cars to and from ${siteConfig.airport.name}, at a fixed fare confirmed before you book.`,
);

export default function ServicesPage() {
  return (
    <>
      <main id="main" className="flex-1">
        <PageHero
          breadcrumbs={[
            { name: "Home", path: "/" },
            { name: "Services", path: "/services" },
          ]}
          title="From your door to the terminal, and back."
          lead="Airport transfers, meet and greet, child seats, group travel and executive cars, all at a fixed fare confirmed before you book."
        />

        <div className="section-y">
          <div className="container-page">
            {services.map(({ id, title, body, tellUs }, index) => (
              <section
                key={id}
                id={id}
                aria-labelledby={`${id}-heading`}
                className="grid-page gap-y-8 py-16 not-first:border-t first:pt-0 last:pb-0 lg:py-24"
              >
                <Reveal className="col-span-12 lg:col-span-4">
                  <p
                    aria-hidden
                    className="font-heading type-lead text-muted-foreground tabular-nums"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </p>
                  <h2 id={`${id}-heading`} className="mt-4 type-h2">
                    {title}
                  </h2>
                </Reveal>
                <Reveal className="col-span-12 lg:col-span-7 lg:col-start-6">
                  <p className="type-lead">{body}</p>
                  <h3 className="mt-10 eyebrow text-muted-foreground">When you message, tell us</h3>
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
      <MobileCtaBar />
    </>
  );
}
