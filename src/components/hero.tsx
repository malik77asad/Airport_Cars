import Image from "next/image";
import { Banknote, Check, CreditCard, MapPin, Smartphone } from "lucide-react";

import { AircraftStage } from "@/components/aircraft/aircraft-stage";
import { BookingCard } from "@/components/booking-card";
import { MaskLine, Reveal } from "@/components/reveal";
import { siteConfig } from "@/config/site";
import { mapsProviderName } from "@/lib/maps-provider";
import { cardPaymentsEnabled } from "@/lib/stripe";

// The headline, line by line, at every size.
const headline = ["Relax, your ride to", siteConfig.airport.name, "is sorted."];
const LINE_STAGGER = 0.08;
const afterHeadline = headline.length * LINE_STAGGER;

// Phones and tablets: two short lines under the headline, each an approved claim.
const heroPoints = [
  "See your price and book online",
  "Any address or postcode, not just the airport",
];

// Booking facts, shown under the card. Card payment is only claimed when it is on.
function trustPoints(cardPayments: boolean) {
  return [
    { icon: MapPin, label: "Postcode to postcode" },
    { icon: Smartphone, label: "Book online, no account" },
    ...(cardPayments ? [{ icon: CreditCard, label: "Pay by card online" }] : []),
    { icon: Banknote, label: cardPayments ? "Or cash to the driver" : "Pay cash to the driver" },
  ];
}

/*
 * The opening scene: dusk above the clouds, the headline on the dark side of the sky and the
 * aircraft on the bright side, with the reservation card resting on the cloud line. The sky and
 * the still aircraft are pictures; the aircraft comes alive on large screens (see AircraftStage).
 */
export function Hero() {
  const cardPayments = cardPaymentsEnabled();

  return (
    <section aria-labelledby="hero-heading" className="relative isolate">
      {/* data-fab-avoid: the floating buttons wait until the hero and the form have gone by. */}
      <div data-fab-avoid className="relative isolate overflow-hidden bg-night on-dark">
        <div aria-hidden className="absolute inset-0 -z-20 settle">
          <Image
            src="/images/sky-hero.webp"
            alt=""
            fill
            priority
            quality={90}
            sizes="100vw"
            className="object-cover object-[70%_100%] lg:object-[50%_72%]"
          />
        </div>
        <div
          aria-hidden
          className="absolute inset-0 -z-20 bg-[linear-gradient(to_bottom,rgb(17_16_15/0.72),rgb(17_16_15/0.1)_45%,rgb(17_16_15/0.35))] lg:bg-[linear-gradient(to_right,rgb(17_16_15/0.78),rgb(17_16_15/0.35)_45%,transparent_75%)]"
        />

        {/* From lg the bottom padding is the booking card's overlap plus a gap above it. */}
        <div className="relative container-page flex flex-col pt-[calc(var(--header-height)+1.5rem)] pb-22 lg:min-h-[min(54rem,90svh)] lg:pt-[calc(var(--header-height)+2rem)] lg:pb-64">
          <div className="relative z-10">
            {/*
             * Shown only while siteConfig.licensed is true (the footer and contact page say the
             * same). No licence number and no council until the client confirms them.
             */}
            {siteConfig.licensed && (
              <Reveal onLoad>
                <p className="flex items-center gap-3 text-sm font-medium text-foreground/85">
                  <span aria-hidden className="h-px w-8 bg-accent" />
                  Licensed private hire operator
                </p>
              </Reveal>
            )}
            <h1 id="hero-heading" className="mt-5 type-hero lg:mt-6">
              {headline.map((line, index) => (
                <MaskLine key={line} delay={0.05 + index * LINE_STAGGER}>
                  {index > 0 && " "}
                  {line}
                </MaskLine>
              ))}
            </h1>
            {/* Rises without fading: this may be the page's Largest Contentful Paint. */}
            <Reveal onLoad fade={false} delay={0.1 + afterHeadline}>
              <ul className="mt-5 grid gap-2 text-foreground/90 lg:hidden">
                {heroPoints.map((point) => (
                  <li key={point} className="flex items-center gap-3">
                    <Check
                      aria-hidden
                      strokeWidth={1.75}
                      className="size-4.5 shrink-0 text-accent"
                    />
                    {point}
                  </li>
                ))}
              </ul>
              <p className="mt-6 max-w-[32rem] type-lead text-foreground/85 max-lg:hidden">
                Enter any pickup and drop-off, see the price for every car and book in a minute.
                Landing late? We follow your flight, so your driver is there when you land.
              </p>
            </Reveal>
          </div>

          {/* Phones: under the words, running off the right edge. From lg: beside them. */}
          <div className="mt-1 -mr-[24vw] -ml-[4vw] glide-in sm:-mt-20 sm:-mr-[10vw] sm:ml-[8vw] lg:absolute lg:top-[6.25rem] lg:left-[calc(45%+clamp(0rem,(100vw-90rem)*0.27,10rem))] lg:m-0 lg:w-[max(62%,44rem,46vw)]">
            <AircraftStage className="float-slow" />
          </div>
        </div>
      </div>

      {/* Rests on the hero's cloud line. The html scroll padding keeps it clear of the navbar. */}
      <div id="booking" className="relative z-10 container-page -mt-20 lg:-mt-56">
        <BookingCard
          showOrsAttribution={mapsProviderName() === "ors"}
          cardPayments={cardPayments}
        />
        <ul className="mt-8 flex flex-wrap justify-center gap-x-10 gap-y-3 text-sm font-medium text-muted-foreground lg:mt-10 lg:gap-x-14">
          {trustPoints(cardPayments).map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center gap-2.5">
              <Icon aria-hidden strokeWidth={1.5} className="size-5 shrink-0 text-accent" />
              {label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
