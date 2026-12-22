import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";

import { WhatsAppButton } from "@/components/cta-buttons";
import { FaqJsonLd, FaqSection } from "@/components/faq-section";
import { FinalCta } from "@/components/final-cta";
import { PageHero } from "@/components/page-hero";
import { Button, ButtonArrow } from "@/components/ui/button";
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
  const description = `Taxi between ${area.area} and ${airport.name}, ${airport.terminals.join(" and ")}. About ${area.approxTime}. See your price and book online.`;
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
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/#booking">
              See your price
              <ButtonArrow />
            </Link>
          </Button>
          <WhatsAppButton
            size="md"
            href={buildAreaWhatsAppUrl(area.area)}
            purpose={`about a taxi from ${area.area}`}
          />
        </div>
        <dl className="mt-head grid border-t border-foreground/20 sm:auto-cols-fr sm:grid-flow-col">
          {facts.map(({ label, value }) => (
            <div
              key={label}
              className="border-b border-foreground/20 py-4.5 sm:border-b-0 sm:border-foreground/20 sm:px-8 sm:pt-6 sm:pb-0 sm:not-last:border-r sm:first:pl-0"
            >
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="mt-1 font-heading text-xl leading-snug lg:text-2xl">{value}</dd>
            </div>
          ))}
        </dl>
      </PageHero>

      <section aria-labelledby="notes-heading" className="section-y">
        <div className="container-page grid-page gap-y-head">
          <Reveal className="col-span-12 lg:col-span-5">
            <h2 id="notes-heading" className="type-h2">
              Getting to the airport from {area.area}
            </h2>
          </Reveal>
          <RevealList ordered className="col-span-12 border-b lg:col-span-6 lg:col-start-7">
            {area.notes.map((note, index) => (
              <RevealItem
                key={note}
                className="grid grid-cols-[2rem_minmax(0,1fr)] items-baseline gap-x-3 border-t py-6 sm:grid-cols-[4rem_minmax(0,1fr)] sm:gap-x-6 lg:py-8"
              >
                <span aria-hidden className="font-heading text-2xl leading-none text-accent">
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
        className="bg-subtle"
      />

      <section aria-labelledby="nearby-heading" className="py-16 lg:py-24">
        <div className="container-page grid-page gap-y-4 lg:items-center">
          <h2 id="nearby-heading" className="col-span-12 type-h3 lg:col-span-3">
            Nearby areas
          </h2>
          <ul className="col-span-12 grid gap-3 sm:flex sm:flex-wrap lg:col-span-9">
            {nearby.map((other) => (
              <li key={other.slug}>
                <Link
                  href={areaPath(other.slug)}
                  className="group/nearby flex min-h-12 press items-center gap-2.5 rounded-full bg-card px-5 py-2 leading-snug ring-1 ring-border transition-[box-shadow,scale] duration-300 hover:ring-foreground/40 motion-reduce:transition-none"
                >
                  <span className="link-underline font-semibold">Taxi from {other.area}</span>
                  <span className="text-sm whitespace-nowrap text-muted-foreground max-sm:ml-auto">
                    {other.approxTime}
                  </span>
                  <ArrowRight
                    aria-hidden
                    className="size-4 shrink-0 transition-transform duration-300 ease-out-quart group-hover/nearby:translate-x-1 motion-reduce:transition-none"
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
            Use the{" "}
            <Link
              href="/#booking"
              className="font-semibold text-accent underline underline-offset-4"
            >
              booking form on our home page
            </Link>{" "}
            to see your price and book in a minute, paying by card or cash. Or call or WhatsApp us
            and we will book it for you.
          </>
        }
        whatsappUrl={buildAreaWhatsAppUrl(area.area)}
      />
    </main>
  );
}
