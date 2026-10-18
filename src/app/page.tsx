import type { Metadata } from "next";

import { AreasSection } from "@/components/areas-section";
import { FaqSection } from "@/components/faq-section";
import { FinalCta } from "@/components/final-cta";
import { FleetSection } from "@/components/fleet-section";
import { Hero } from "@/components/hero";
import { HowItWorks } from "@/components/how-it-works";
import { MobileCtaBar } from "@/components/mobile-cta-bar";
import { PhotoBand } from "@/components/photo-band";
import { ServicesSection } from "@/components/services-section";
import { TrustBar } from "@/components/trust-bar";
import { homeFaqs } from "@/config/content";
import { siteConfig } from "@/config/site";
import { pageOpenGraph } from "@/lib/utils";

const title = `${siteConfig.airport.name} Taxi with Fixed Fares | ${siteConfig.name}`;
const description = `Fixed-fare taxis to and from ${siteConfig.airport.name}, ${siteConfig.airport.terminals.join(" and ")}. Open 24 hours. Send your journey on WhatsApp or call us for a quote.`;

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/" },
  openGraph: pageOpenGraph("/", title, description),
};

export default function HomePage() {
  return (
    <>
      <main id="main" className="flex-1">
        <Hero />
        <TrustBar />
        <ServicesSection />
        <PhotoBand />
        <FleetSection />
        <HowItWorks />
        <AreasSection />
        <FaqSection
          id="faq"
          title="Before you book."
          description="If your question is not here, call or message us. We answer day and night."
          faqs={homeFaqs}
          moreHref="/faq"
          className="border-t bg-card"
        />
        <FinalCta />
      </main>
      <MobileCtaBar />
    </>
  );
}
