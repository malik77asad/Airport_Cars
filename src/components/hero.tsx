import { MapPin, MessageCircle, Smartphone, Wallet } from "lucide-react";

import { BookingCard } from "@/components/booking-card";
import { CtaPair } from "@/components/cta-buttons";
import { ParallaxImage } from "@/components/parallax-image";
import { MaskLine, Reveal } from "@/components/reveal";
import { siteConfig } from "@/config/site";
import { noBreak } from "@/lib/utils";

const { airport } = siteConfig;

const headline = ["Relax, your ride to", airport.name, "is sorted."];
const LINE_STAGGER = 0.06;
const afterHeadline = headline.length * LINE_STAGGER;

// Booking facts already stated on the site, shown as a compact strip under the card.
const trustPoints = [
  { icon: MessageCircle, label: "Book on WhatsApp or by phone" },
  { icon: Smartphone, label: "No app and no account" },
  { icon: Wallet, label: "No payment on this website" },
  { icon: MapPin, label: `Operating from ${airport.name}` },
];

export function Hero() {
  return (
    <section aria-labelledby="hero-heading" className="relative isolate -mt-(--header-height)">
      <div className="relative isolate overflow-hidden on-dark">
        <div className="absolute inset-0 -z-10 bg-night">
          <ParallaxImage
            mode="hero"
            settle
            src="/images/hero.jpg"
            alt="View from an aircraft window of the wing tip above a busy motorway lined with trees"
            priority
            fetchPriority="high"
            sizes="(max-width: 1023px) 150vw, 100vw"
            imageClassName="object-cover object-[45%_40%] lg:object-[60%_45%]"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-linear-to-b from-night/75 via-night/60 to-night/85 lg:bg-linear-to-r lg:from-night/90 lg:via-night/60 lg:to-night/20"
          />
          {/* A soft blue bloom behind the headline. */}
          <div
            aria-hidden
            className="absolute -top-1/4 -left-1/4 size-[60rem] max-w-none rounded-full bg-[radial-gradient(closest-side,rgb(31_94_255/0.35),transparent)]"
          />
        </div>

        {/*
         * The bottom padding is the booking card's overlap plus a 32px gap, so the card always sits
         * 32px below the last line of the hero. Phones read headline, one line, then the card, so
         * the card's direction toggle and first field sit above the fold. Full height only from lg.
         */}
        <div className="container-page flex flex-col pt-[calc(var(--header-height)+1.25rem)] pb-24 lg:min-h-[min(100svh,56rem)] lg:justify-center lg:pt-[calc(var(--header-height)+4rem)] lg:pb-44">
          <Reveal onLoad className="hidden lg:block">
            <p className="badge">{airport.terminals.map(noBreak).join(" and ")}</p>
          </Reveal>
          <h1 id="hero-heading" className="max-w-4xl type-hero font-extrabold lg:mt-5">
            {headline.map((line, index) => (
              <MaskLine
                key={line}
                delay={0.05 + index * LINE_STAGGER}
                className={index === headline.length - 1 ? "text-accent" : undefined}
              >
                {index > 0 && " "}
                {line}
              </MaskLine>
            ))}
          </h1>
          <Reveal onLoad fade={false} delay={0.1 + afterHeadline}>
            <p className="mt-4 max-w-xl type-lead font-medium text-foreground/90 lg:mt-6">
              Tell us where and when, and we send you a quote before you book.
              <span className="max-lg:hidden">
                {" "}
                Landing late? We follow your flight, so your driver is there when you land.
              </span>
            </p>
          </Reveal>
          {/* Phones get the booking card and the floating buttons instead of a second pair. */}
          <Reveal onLoad delay={0.2 + afterHeadline} className="hidden lg:block">
            <CtaPair className="mt-8" />
          </Reveal>
        </div>
      </div>

      <div id="booking" className="relative z-10 container-page -mt-16 lg:-mt-36">
        <Reveal onLoad delay={0.15 + afterHeadline}>
          <BookingCard />
        </Reveal>
      </div>

      <div className="container-page">
        <ul className="mt-5 grid grid-cols-2 gap-x-3 gap-y-4 rounded-lg border bg-subtle p-4 text-sm leading-snug font-semibold sm:p-5 lg:mt-8 lg:grid-cols-4 lg:gap-x-8 lg:px-8 lg:py-6">
          {trustPoints.map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center gap-2.5">
              <span
                aria-hidden
                className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground shadow-[0_6px_14px_-6px_var(--brand-blue)]"
              >
                <Icon className="size-4" />
              </span>
              {label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
