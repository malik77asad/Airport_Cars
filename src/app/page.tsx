import type { Metadata } from "next";

import { ContactSection } from "@/components/contact-section";
import { FaqSection } from "@/components/faq-section";
import { FleetSection } from "@/components/fleet-section";
import { Hero } from "@/components/hero";
import { HowItWorks } from "@/components/how-it-works";
import { MobileCtaBar } from "@/components/mobile-cta-bar";
import { RoutesSection } from "@/components/routes-section";
import { ServicesSection } from "@/components/services-section";
import { TrustBar } from "@/components/trust-bar";
import { faqs } from "@/config/content";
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
        <FleetSection />
        <HowItWorks />
        <RoutesSection />
        <FaqSection
          id="faq"
          title="Common questions"
          description="If your question is not answered here, call or message us."
          faqs={faqs}
          className="border-t bg-card py-16 sm:py-24"
        />
        <ContactSection />
      </main>
      <MobileCtaBar />
    </>
  );
}
