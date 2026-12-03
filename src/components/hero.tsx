import { MapPin, MessageCircle, Smartphone, Wallet } from "lucide-react";

import { BookingCard } from "@/components/booking-card";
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
  { icon: MessageCircle, label: "Book by WhatsApp or phone" },
  { icon: Smartphone, label: "No app, no account" },
  { icon: Wallet, label: "Nothing to pay online" },
  { icon: MapPin, label: "Operating from the airport" },
];

export function Hero() {
  return (
    <section aria-labelledby="hero-heading" className="relative isolate -mt-(--header-height)">
      <div className="relative isolate overflow-hidden on-dark">
        {/*
         * Large screens: the aerial photo fills the band behind the text. Its sizes asks for a tiny
         * file below lg, where it is not shown, so phones never download it. (The full width is
         * written as calc(100vw): a bare 100vw makes Next.js leave the small widths out of the file
         * list, and phones would then fetch a 640px aerial.)
         */}
        <div className="absolute inset-0 -z-10 hidden bg-night lg:block">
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
          {/* A soft blue bloom behind the headline. */}
          <div
            aria-hidden
            className="absolute -top-1/4 -left-1/4 size-[60rem] max-w-none rounded-full bg-[radial-gradient(closest-side,rgb(31_94_255/0.35),transparent)]"
          />
        </div>

        {/*
         * Phones and tablets: crisp type on solid night with blue glows. As on desktop, the booking
         * card overlaps the foot of the band, so the form is in the first screen.
         */}
        <div aria-hidden className="absolute inset-0 -z-10 bg-night lg:hidden">
          <div className="absolute -top-40 -left-40 size-[34rem] rounded-full bg-[radial-gradient(closest-side,rgb(31_94_255/0.45),transparent)]" />
          <div className="absolute -right-48 bottom-0 size-[28rem] rounded-full bg-[radial-gradient(closest-side,rgb(126_166_255/0.18),transparent)]" />
        </div>

        {/*
         * The bottom padding is the booking card's overlap plus a 32px gap, so the card sits 32px
         * below the last line of the hero: an 80px overlap below lg, 144px from lg.
         */}
        <div className="container-page flex flex-col pt-[calc(var(--header-height)+1rem)] pb-28 lg:pt-[calc(var(--header-height)+4rem)] lg:pb-44">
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
            <p className="mt-3 max-w-xl type-lead font-medium text-foreground/90 lg:mt-6">
              Enter your route and see an instant fare for every vehicle before you book.
              <span className="max-lg:hidden">
                {" "}
                Landing late? We follow your flight, so your driver is there when you land.
              </span>
            </p>
          </Reveal>
        </div>
      </div>

      {/* The card overlaps the hero's foot, so the form starts in the first screen on phones too. */}
      <div id="booking" className="relative z-10 container-page -mt-20 lg:-mt-36">
        <BookingCard showOrsAttribution={(process.env.MAPS_PROVIDER || "ors") === "ors"} />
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
