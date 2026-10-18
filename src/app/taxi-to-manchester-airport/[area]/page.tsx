import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";

import { FaqJsonLd, FaqSection } from "@/components/faq-section";
import { FinalCta } from "@/components/final-cta";
import { MobileCtaBar } from "@/components/mobile-cta-bar";
import { PageHero } from "@/components/page-hero";
import { Reveal, RevealItem, RevealList } from "@/components/reveal";
import { areaPath, areas, areaSlugs } from "@/config/content";
import { siteConfig } from "@/config/site";
import { buildAreaWhatsAppUrl } from "@/lib/booking-search";
import { noBreak, pageOpenGraph } from "@/lib/utils";

const { airport } = siteConfig;
const MAX_TITLE_LENGTH = 60;

type AreaPageProps = {
  params: Promise<{ area: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return areaSlugs.map((area) => ({ area }));
}

function getArea(slug: string) {
  return areas.find((area) => area.slug === slug);
}

export async function generateMetadata({ params }: AreaPageProps): Promise<Metadata> {
  const area = getArea((await params).area);
  if (!area) return {};

  const baseTitle = `${area.area} to ${airport.name} Taxi`;
  const brandedTitle = `${baseTitle} | ${siteConfig.name}`;
  const title = brandedTitle.length <= MAX_TITLE_LENGTH ? brandedTitle : baseTitle;
  const description = `Fixed-fare taxi between ${area.area} and ${airport.name}, ${airport.terminals.join(" and ")}. About ${area.approxTime}. Book by WhatsApp or phone, 24/7.`;
  const path = areaPath(area.slug);

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: pageOpenGraph(path, title, description),
  };
}

export default async function AreaPage({ params }: AreaPageProps) {
  const area = getArea((await params).area);
  if (!area) notFound();

  const nearby = area.nearby.flatMap((slug) => areas.filter((other) => other.slug === slug));
  const facts = [
    { label: "Approx. journey time", value: area.approxTime },
    ...(area.roads.length > 0 ? [{ label: "Main roads", value: area.roads.join(", ") }] : []),
    { label: "Terminals", value: airport.terminals.map(noBreak).join(" and ") },
    ...(area.fare !== undefined ? [{ label: "Fare", value: `From £${area.fare}` }] : []),
  ];

  return (
    <>
      <main id="main" className="flex-1">
        <FaqJsonLd faqs={area.faq} />
        <PageHero
          breadcrumbs={[
            { name: "Home", path: "/" },
            { name: "Areas", path: "/areas" },
            { name: area.area, path: areaPath(area.slug) },
          ]}
          title={`Taxi from ${area.area} to ${airport.name}`}
          lead={area.intro}
        >
          <dl className="mt-16 grid border-t border-white/15 sm:auto-cols-fr sm:grid-flow-col lg:mt-24">
            {facts.map(({ label, value }) => (
              <div
                key={label}
                className="border-b border-white/15 py-6 sm:border-b-0 sm:px-8 sm:not-last:border-r sm:first:pl-0"
              >
                <dt className="eyebrow text-white/70">{label}</dt>
                <dd className="mt-2 font-heading type-h3">{value}</dd>
              </div>
            ))}
          </dl>
        </PageHero>

        <section aria-labelledby="notes-heading" className="section-y">
          <div className="container-page grid-page gap-y-12">
            <Reveal className="col-span-12 lg:col-span-4">
              <h2 id="notes-heading" className="type-h2">
                Getting to the airport from {area.area}
              </h2>
            </Reveal>
            <RevealList ordered className="col-span-12 border-b lg:col-span-7 lg:col-start-6">
              {area.notes.map((note, index) => (
                <RevealItem
                  key={note}
                  className="grid grid-cols-[3rem_minmax(0,1fr)] items-baseline gap-x-4 border-t py-8 sm:grid-cols-[5rem_minmax(0,1fr)] sm:gap-x-8"
                >
                  <span
                    aria-hidden
                    className="font-heading type-lead text-muted-foreground tabular-nums"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <p className="type-lead">{note}</p>
                </RevealItem>
              ))}
            </RevealList>
          </div>
        </section>

        <FaqSection
          id="area-faq"
          title={`Questions about travelling from ${area.area}`}
          faqs={area.faq}
          className="border-t bg-card"
        />

        <section aria-labelledby="nearby-heading" className="border-t py-16 lg:py-24">
          <div className="container-page grid-page gap-y-8 lg:items-center">
            <h2 id="nearby-heading" className="col-span-12 type-h3 lg:col-span-3">
              Nearby areas
            </h2>
            <ul className="col-span-12 flex flex-wrap gap-x-12 gap-y-2 lg:col-span-9">
              {nearby.map((other) => (
                <li key={other.slug}>
                  <Link
                    href={areaPath(other.slug)}
                    className="group/nearby inline-flex min-h-12 items-center gap-2"
                  >
                    <span className="link-underline font-semibold">Taxi from {other.area}</span>
                    <span className="text-sm text-muted-foreground">{other.approxTime}</span>
                    <ArrowRight
                      aria-hidden
                      className="size-4 transition-transform duration-300 ease-out-quart group-hover/nearby:translate-x-1 motion-reduce:transition-none"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <FinalCta
          title="How to book"
          lead={
            <>
              Send us your journey on WhatsApp or give us a call. We reply with your fixed fare and
              confirm the details with you before you book. You can also use the{" "}
              <Link
                href="/#booking"
                className="font-semibold text-white underline underline-offset-4"
              >
                quote form on our home page
              </Link>
              .
            </>
          }
          whatsappUrl={buildAreaWhatsAppUrl(area.area)}
        />
      </main>
      <MobileCtaBar />
    </>
  );
}
