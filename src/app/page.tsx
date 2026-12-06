import type { Metadata } from "next";

import { AreasSection } from "@/components/areas-section";
import { FaqSection } from "@/components/faq-section";
import { FinalCta } from "@/components/final-cta";
import { FleetSection } from "@/components/fleet-section";
import { GetQuotePill } from "@/components/get-quote-pill";
import { Hero } from "@/components/hero";
import { HowItWorks } from "@/components/how-it-works";
import { ServicesSection } from "@/components/services-section";
import { WhyChooseUs } from "@/components/why-choose-us";
import { homeFaqs } from "@/config/content";
import { siteConfig } from "@/config/site";
import { pageOpenGraph } from "@/lib/utils";

const title = `${siteConfig.airport.name} Taxi Transfers | ${siteConfig.name}`;
const description = `Taxis to and from ${siteConfig.airport.name} and anywhere in the UK. Enter any address or postcode, see your price and book online. Pay by card or cash.`;

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/" },
  openGraph: pageOpenGraph("/", title, description),
};

export default function HomePage() {
  return (
    <main id="main" className="flex-1">
      <Hero />
      {/* The cars and their prices come straight after the booking form: they are what is sold. */}
      <FleetSection />
      <WhyChooseUs />
      <HowItWorks />
      <ServicesSection />
      <AreasSection />
      <FaqSection
        id="faq"
        title="Before you book."
        description="The questions we hear most, answered in a line or two."
        faqs={homeFaqs}
        moreHref="/faq"
        className="bg-subtle"
      />
      <FinalCta
        title="Flying soon? Get your ride sorted."
        lead="See your price and book above, or call or WhatsApp us and we will book it for you."
        showPhoneNumber={false}
        className="bg-subtle"
      />
      <GetQuotePill />
    </main>
  );
}
