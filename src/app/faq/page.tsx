import type { Metadata } from "next";

import { FaqJsonLd, FaqList } from "@/components/faq-section";
import { FinalCta } from "@/components/final-cta";
import { MobileCtaBar } from "@/components/mobile-cta-bar";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/reveal";
import { faqGroups, faqs } from "@/config/content";
import { siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/utils";

export const metadata: Metadata = pageMetadata(
  "/faq",
  "Frequently Asked Questions",
  `Answers about fixed fares, booking, flight delays, terminals, child seats, payment and changes for taxis to and from ${siteConfig.airport.name}.`,
);

function groupId(title: string) {
  return title.toLowerCase().replaceAll(" ", "-");
}

export default function FaqPage() {
  return (
    <>
      <main id="main" className="flex-1">
        <FaqJsonLd faqs={faqs} />
        <PageHero
          breadcrumbs={[
            { name: "Home", path: "/" },
            { name: "FAQ", path: "/faq" },
          ]}
          title="Questions before you book."
          lead="Fares, pickups, flights and payment. If your question is not here, call or message us. We answer day and night."
        />

        <div className="section-y">
          <div className="container-page grid gap-24 lg:gap-32">
            {faqGroups.map((group) => (
              <section
                key={group.title}
                aria-labelledby={groupId(group.title)}
                className="grid-page gap-y-8"
              >
                <Reveal className="col-span-12 lg:col-span-5">
                  <h2 id={groupId(group.title)} className="type-h2">
                    {group.title}
                  </h2>
                </Reveal>
                <Reveal className="col-span-12 lg:col-span-6 lg:col-start-7">
                  <FaqList faqs={group.faqs} />
                </Reveal>
              </section>
            ))}
          </div>
        </div>

        <FinalCta
          title="Still have a question?"
          lead="Call or message us. We answer day and night, and we confirm your fixed fare before you book."
        />
      </main>
      <MobileCtaBar />
    </>
  );
}
