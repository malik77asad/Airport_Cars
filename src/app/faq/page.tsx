import type { Metadata } from "next";

import { FaqJsonLd, FaqList } from "@/components/faq-section";
import { FinalCta } from "@/components/final-cta";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/reveal";
import { faqGroups, faqs } from "@/config/content";
import { siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/utils";

export const metadata: Metadata = pageMetadata(
  "/faq",
  "Frequently Asked Questions",
  `Answers about fares, booking, flight delays, terminals, child seats, payment and changes for taxis to and from ${siteConfig.airport.name}.`,
);

function groupId(title: string) {
  return title.toLowerCase().replaceAll(" ", "-");
}

export default function FaqPage() {
  return (
    <main id="main" className="flex-1">
      <FaqJsonLd faqs={faqs} />
      <PageHero
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "FAQ", path: "/faq" },
        ]}
        title="Questions before you book."
        lead="Fares, pickups, flights and payment. If your question is not here, call or message us."
      />

      <div className="section-y">
        <div className="container-page grid gap-16 lg:gap-28">
          {faqGroups.map((group) => (
            <section
              key={group.title}
              aria-labelledby={groupId(group.title)}
              className="grid-page gap-y-head"
            >
              <Reveal className="col-span-12 lg:sticky lg:top-32 lg:col-span-4 lg:self-start">
                <h2 id={groupId(group.title)} className="type-h2">
                  {group.title}
                </h2>
              </Reveal>
              <Reveal className="col-span-12 lg:col-span-7 lg:col-start-6">
                <FaqList faqs={group.faqs} />
              </Reveal>
            </section>
          ))}
        </div>
      </div>

      <FinalCta title="Still have a question?" lead="Call or message us and we will help." />
    </main>
  );
}
