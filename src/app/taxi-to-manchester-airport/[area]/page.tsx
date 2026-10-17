import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronRight, MessageCircle, Phone } from "lucide-react";

import { FaqSection } from "@/components/faq-section";
import { Button } from "@/components/ui/button";
import { areaPath, areas, areaSlugs } from "@/config/content";
import { contactLinks, siteConfig } from "@/config/site";
import { buildGeneralWhatsAppUrl } from "@/lib/booking-search";
import { cn, pageOpenGraph, toJsonLd } from "@/lib/utils";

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

  const path = areaPath(area.slug);
  const nearby = area.nearby.flatMap((slug) => areas.filter((other) => other.slug === slug));
  const whatsappUrl = buildGeneralWhatsAppUrl(
    `Hello ${siteConfig.name}, I would like a fixed price quote for a taxi between ${area.area} and ${airport.name}.`,
  );
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: `Taxi to ${airport.name}`, path: "/#routes" },
    { name: area.area, path },
  ];
  const facts = [
    { label: "Approx. journey time", value: area.approxTime },
    ...(area.roads.length > 0 ? [{ label: "Main roads", value: area.roads.join(", ") }] : []),
    { label: "Terminals", value: airport.terminals.join(" and ") },
    ...(area.fare !== undefined ? [{ label: "Fare", value: `From £${area.fare}` }] : []),
  ];

  return (
    <main id="main" className="flex-1">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: toJsonLd({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: breadcrumbs.map((crumb, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: crumb.name,
              item: `${siteConfig.siteUrl}${crumb.path}`,
            })),
          }),
        }}
      />

      <section aria-labelledby="area-heading" className="border-b bg-card">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm text-muted-foreground">
              {breadcrumbs.map((crumb, index) => {
                const isLast = index === breadcrumbs.length - 1;
                return (
                  <li key={crumb.path} className="flex items-center gap-1.5">
                    {isLast ? (
                      <span aria-current="page" className="font-medium text-foreground">
                        {crumb.name}
                      </span>
                    ) : (
                      <>
                        <Link
                          href={crumb.path}
                          className="underline-offset-4 hover:text-foreground hover:underline"
                        >
                          {crumb.name}
                        </Link>
                        <ChevronRight aria-hidden className="size-3.5" />
                      </>
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>

          <h1
            id="area-heading"
            className="mt-8 max-w-3xl text-4xl leading-[1.08] tracking-[-0.02em] sm:text-5xl lg:text-6xl"
          >
            Taxi from {area.area} to {airport.name}
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            {area.intro}
          </p>

          <dl className="mt-10 grid border-t sm:auto-cols-fr sm:grid-flow-col">
            {facts.map(({ label, value }) => (
              <div
                key={label}
                className="border-b py-4 sm:border-b-0 sm:px-5 sm:not-last:border-r sm:first:pl-0"
              >
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd className="mt-1 font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section aria-labelledby="notes-heading" className="py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
          <h2
            id="notes-heading"
            className="text-3xl leading-tight tracking-[-0.015em] sm:text-4xl lg:col-span-4"
          >
            Getting to the airport from {area.area}
          </h2>
          <ul className="border-b lg:col-span-8">
            {area.notes.map((note) => (
              <li key={note} className="border-t py-5 leading-relaxed text-muted-foreground">
                {note}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FaqSection
        id="area-faq"
        title={`Questions about travelling from ${area.area}`}
        faqs={area.faq}
        className="border-t bg-card py-16 sm:py-20"
      />

      <section aria-labelledby="book-heading" className="bg-brand-navy py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 id="book-heading" className="text-3xl leading-tight tracking-[-0.015em] sm:text-4xl">
            How to book
          </h2>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-white/75">
            Send us your journey on WhatsApp or give us a call. We reply with your fixed fare and
            confirm the details with you before you book.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild variant="accent" size="lg">
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                <MessageCircle aria-hidden />
                Send on WhatsApp
              </a>
            </Button>
            <Button asChild variant="outline" size="lg">
              <a href={contactLinks.phone}>
                <Phone aria-hidden />
                Call {siteConfig.contact.phone.display}
              </a>
            </Button>
          </div>
          <p className="mt-6 text-sm text-white/75">
            You can also use the{" "}
            <Link
              href="/#booking"
              className="font-semibold text-white underline underline-offset-4"
            >
              quote form on our home page
            </Link>
            .
          </p>
        </div>
      </section>

      <section aria-labelledby="nearby-heading" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2
            id="nearby-heading"
            className="text-3xl leading-tight tracking-[-0.015em] sm:text-4xl"
          >
            Nearby areas
          </h2>
          <ul
            className={cn(
              "mt-8 grid border-t sm:grid-cols-2",
              nearby.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3",
            )}
          >
            {nearby.map((other) => (
              <li key={other.slug} className="border-b">
                <Link
                  href={areaPath(other.slug)}
                  className="group flex min-h-11 items-center justify-between gap-3 py-4 pr-4"
                >
                  <span>
                    <span className="block font-semibold group-hover:underline group-hover:underline-offset-4">
                      Taxi from {other.area}
                    </span>
                    <span className="text-sm text-muted-foreground">{other.approxTime}</span>
                  </span>
                  <ArrowRight aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
