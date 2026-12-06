import { Fragment } from "react";
import { ArrowDown, Banknote, Check, CreditCard, MapPin, Smartphone } from "lucide-react";

import { BookingCard } from "@/components/booking-card";
import { ParallaxImage } from "@/components/parallax-image";
import { MaskLine, Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { mapsProviderName } from "@/lib/maps-provider";
import { cardPaymentsEnabled } from "@/lib/stripe";

const { airport } = siteConfig;

/*
 * The headline, line by line. Parts within a line sit on one line from lg; below lg each part
 * takes its own line, so the phone headline is five short lines set large.
 */
const headline: readonly (readonly string[])[] = [
  ["Relax,", "your ride to"],
  airport.name.split(" "),
  ["is sorted."],
];
const LINE_STAGGER = 0.06;
const afterHeadline = headline.length * LINE_STAGGER;

// Phones only: three short lines under the headline, each an approved claim.
const heroPoints = [
  "See your price and book online",
  "Any address or postcode, not just the airport",
];

// Booking facts, shown as a compact strip under the card. Card payment is only claimed when on.
function trustPoints(cardPayments: boolean) {
  return [
    { icon: MapPin, label: "Postcode to postcode" },
    { icon: Smartphone, label: "Book online, no account" },
    ...(cardPayments ? [{ icon: CreditCard, label: "Pay by card online" }] : []),
    { icon: Banknote, label: cardPayments ? "Or cash to the driver" : "Pay cash to the driver" },
  ];
}

/*
 * One quiet line above the headline: "Licensed private hire operator", shown only while
 * siteConfig.licensed is true (the footer and contact page say the same). No boxes, no licence
 * number and no council until the client confirms them.
 */
function TrustLine() {
  if (!siteConfig.licensed) return null;
  return (
    <p className="text-sm font-medium tracking-wide text-foreground/75">
      Licensed private hire operator
    </p>
  );
}

export function Hero() {
  const cardPayments = cardPaymentsEnabled();
  const points = [
    ...heroPoints,
    cardPayments ? "Pay by card or cash to the driver" : "Pay cash to the driver",
  ];
  return (
    <section aria-labelledby="hero-heading" className="relative isolate -mt-(--header-height)">
      <div className="relative isolate overflow-hidden bg-night on-dark">
        {/*
         * Large screens: the aerial photo fills the band behind the text. Its sizes asks for a tiny
         * file below lg, where it is not shown, so phones never download it. (The full width is
         * written as calc(100vw): a bare 100vw makes Next.js leave the small widths out of the file
         * list, and phones would then fetch a 640px aerial.)
         */}
        <div className="absolute inset-0 -z-10 hidden lg:block">
          <ParallaxImage
            mode="hero"
            settle
            src="/images/hero.jpg"
            alt="View from an aircraft window of the wing tip above a busy motorway lined with trees"
            priority
            fetchPriority="high"
            sizes="(max-width: 1023px) 16px, calc(100vw)"
            imageClassName="object-cover object-[60%_45%]"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-linear-to-r from-night/90 via-night/60 to-night/20"
          />
        </div>

        {/*
         * Below lg the hero is type on flat night and fits the first screen with its one action.
         * From lg the bottom padding is the booking card's 144px overlap plus a 32px gap.
         */}
        <div className="container-page flex flex-col pt-[calc(var(--header-height)+2rem)] pb-12 lg:pt-[calc(var(--header-height)+4rem)] lg:pb-44">
          <Reveal onLoad>
            <TrustLine />
          </Reveal>
          <h1 id="hero-heading" className="mt-6 max-w-4xl type-hero font-extrabold lg:mt-6">
            {headline.map((line, index) => (
              <MaskLine
                key={line.join(" ")}
                delay={0.05 + index * LINE_STAGGER}
                className={index === headline.length - 1 ? "text-accent" : undefined}
              >
                {index > 0 && " "}
                {line.map((part, partIndex) => (
                  <Fragment key={part}>
                    {partIndex > 0 && (
                      <>
                        {" "}
                        <br className="lg:hidden" />
                      </>
                    )}
                    {part}
                  </Fragment>
                ))}
              </MaskLine>
            ))}
          </h1>

          {/* Large screens: one lead paragraph; the booking card below it is the action. */}
          <Reveal onLoad fade={false} delay={0.1 + afterHeadline} className="max-lg:hidden">
            <p className="mt-6 max-w-xl type-lead font-medium text-foreground/90">
              Enter any pickup and drop-off, see the price for every car and book in a minute.
              Landing late? We follow your flight, so your driver is there when you land.
            </p>
          </Reveal>

          {/* Phones and tablets: three short lines and the one action, which scrolls to the form. */}
          {/* Rises without fading: on phones this list is often the Largest Contentful Paint. */}
          <Reveal onLoad fade={false} delay={0.1 + afterHeadline} className="lg:hidden">
            <ul className="mt-7 border-t border-white/15 font-medium">
              {points.map((point) => (
                <li key={point} className="flex items-center gap-3 border-b border-white/15 py-2.5">
                  <Check aria-hidden className="size-4 shrink-0 text-foreground/60" />
                  {point}
                </li>
              ))}
            </ul>
            <Button asChild size="lg" className="mt-8 w-full sm:w-auto">
              <a href="#booking" data-fab-avoid>
                Book your taxi
                <ArrowDown aria-hidden className="size-5" />
              </a>
            </Button>
          </Reveal>
        </div>
      </div>

      {/*
       * The quote section. Below lg it follows the hero; from lg it overlaps the hero's foot. The
       * scroll margin lands it 16px under the sticky header when "Book a taxi" is used.
       */}
      <div id="booking" className="relative z-10 container-page mt-10 scroll-mt-4 lg:-mt-36">
        <BookingCard
          showOrsAttribution={mapsProviderName() === "ors"}
          cardPayments={cardPayments}
        />
      </div>

      <div className="container-page">
        <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-4 rounded-lg border bg-subtle p-4 text-sm leading-snug font-semibold sm:p-5 lg:mt-8 lg:grid-cols-[repeat(auto-fit,minmax(0,1fr))] lg:gap-x-8 lg:px-8 lg:py-6">
          {trustPoints(cardPayments).map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center gap-2.5">
              <Icon aria-hidden className="size-5 shrink-0 text-foreground/70" />
              {label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
