import type { Metadata } from "next";

import { AreaGrid } from "@/components/areas-section";
import { FinalCta } from "@/components/final-cta";
import { MobileCtaBar } from "@/components/mobile-cta-bar";
import { PageHero } from "@/components/page-hero";
import { siteConfig } from "@/config/site";
import { buildGeneralWhatsAppUrl } from "@/lib/booking-search";
import { noBreak, pageMetadata } from "@/lib/utils";

const { airport } = siteConfig;

export const metadata: Metadata = pageMetadata(
  "/areas",
  `Pickup Areas for ${airport.name} Taxis`,
  `The areas we drive from to ${airport.name}, with the usual journey time from each. Fares quoted before you book, open 24 hours.`,
);

export default function AreasPage() {
  return (
    <>
      <main id="main" className="flex-1">
        <PageHero
          breadcrumbs={[
            { name: "Home", path: "/" },
            { name: "Areas", path: "/areas" },
          ]}
          title={`Pickup areas for ${airport.name}.`}
          lead={`Popular places we drive from, with the usual journey time to ${airport.terminals.map(noBreak).join(" and ")}.`}
        />

        <section aria-label="Areas we cover" className="section-y">
          <div className="container-page">
            <AreaGrid
              notListed={
                <>
                  Not listed?{" "}
                  <a
                    href={buildGeneralWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 items-center font-semibold text-accent"
                  >
                    <span className="link-underline">Message us with your address.</span>
                  </a>
                </>
              }
            />
          </div>
        </section>

        <FinalCta />
      </main>
      <MobileCtaBar />
    </>
  );
}
