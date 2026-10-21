import { ArrowDown, ChevronDown, MapPin, MessageCircle, Smartphone, Wallet } from "lucide-react";

import { BookingCard } from "@/components/booking-card";
import { ParallaxImage } from "@/components/parallax-image";
import { MaskLine, Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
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
            imageClassName="object-cover object-[48%_45%] lg:object-[60%_45%]"
          />
          {/* Portrait screens: lighter over the top quarter, strong behind the text and the foot. */}
          <div
            aria-hidden
            className="absolute inset-0 bg-linear-to-b from-night/50 via-night/70 via-40% to-night/90 lg:bg-linear-to-r lg:from-night/90 lg:via-night/60 lg:via-50% lg:to-night/20"
          />
          {/* A soft blue bloom behind the headline. */}
          <div
            aria-hidden
            className="absolute -top-1/4 -left-1/4 size-[60rem] max-w-none rounded-full bg-[radial-gradient(closest-side,rgb(31_94_255/0.35),transparent)]"
          />
          {/* Below lg the photo's bottom edge fades into the page, ahead of the booking card. */}
          <div
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-16 bg-linear-to-b from-transparent to-background lg:hidden"
          />
        </div>

        {/*
         * Below lg the hero fills the first screen on its own: the band starts under the
         * transparent header, so a 100svh minimum leaves 100svh minus the header for the hero's
         * content (a minimum, so short phones still fit everything). The content group starts at
         * least 24px under the header and is centred between it and a small scroll cue, which sits
         * just above the fade into the page. From lg the group's wrapper dissolves (contents) and
         * the bottom padding is the booking card's overlap plus a 32px gap, so the card sits 32px
         * below the last line of the hero.
         */}
        <div className="container-page flex flex-col pt-[calc(var(--header-height)+1.5rem)] pb-16 max-lg:min-h-svh lg:pt-[calc(var(--header-height)+4rem)] lg:pb-44">
          <div className="flex flex-1 flex-col justify-center lg:contents">
            <Reveal onLoad>
              <p className="badge">{airport.terminals.map(noBreak).join(" and ")}</p>
            </Reveal>
            <h1 id="hero-heading" className="mt-4 max-w-4xl type-hero font-extrabold lg:mt-5">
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
            {/* Phones and tablets: the hero's one action. CSS smooth scrolling honours reduced motion. */}
            <Reveal onLoad delay={0.15 + afterHeadline} className="mt-8 lg:hidden">
              <Button asChild className="h-13 px-7">
                <a href="#booking">
                  Get a quote
                  <ArrowDown aria-hidden className="size-4" />
                </a>
              </Button>
            </Reveal>
          </div>
          <ChevronDown
            aria-hidden
            className="mx-auto mt-6 size-5 shrink-0 text-white/60 lg:hidden"
          />
        </div>
      </div>

      {/* Below lg the card is its own block under the hero; from lg it overlaps the hero's foot. */}
      <div id="booking" className="relative z-10 container-page mt-8 lg:-mt-36">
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
