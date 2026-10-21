import Image from "next/image";
import {
  ArrowDown,
  MapPin,
  MessageCircle,
  PlaneLanding,
  ShieldCheck,
  Smartphone,
  Wallet,
} from "lucide-react";

import { BookingCard } from "@/components/booking-card";
import { ParallaxImage } from "@/components/parallax-image";
import { MaskLine, Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { fleet } from "@/config/content";
import { siteConfig } from "@/config/site";
import { noBreak } from "@/lib/utils";

const { airport } = siteConfig;

const headline = ["Relax, your ride to", airport.name, "is sorted."];
const LINE_STAGGER = 0.06;
const afterHeadline = headline.length * LINE_STAGGER;

// The vehicle shown in the phone hero: the MPV, the most striking photo of the fleet.
const heroVehicle = fleet.find((vehicle) => vehicle.slug === "mpv") ?? fleet[0];

// Approved claims, shown as chips on the phone hero's photo.
const heroChips = [
  ...(siteConfig.licensed ? [{ icon: ShieldCheck, label: "Licensed operator" }] : []),
  { icon: PlaneLanding, label: "Flight monitoring" },
];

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
         * Large screens: the aerial photo fills the band behind the text. Each hero photo is marked
         * priority, and each one's sizes asks for a tiny file on the screens that do not show it,
         * so a phone never downloads the aerial and a desktop never downloads the MPV photo. (The
         * aerial's full width is written as calc(100vw): a bare 100vw makes Next.js leave the small
         * widths out of the file list, and phones would then fetch a 640px aerial.)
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
         * Phones and tablets: crisp type on solid night with blue glows. The night ends part-way down
         * the vehicle photo, so the photo bridges the dark hero and the white page below it.
         */}
        <div aria-hidden className="absolute inset-x-0 top-0 bottom-28 -z-10 bg-night lg:hidden">
          <div className="absolute -top-40 -left-40 size-[34rem] rounded-full bg-[radial-gradient(closest-side,rgb(31_94_255/0.45),transparent)]" />
          <div className="absolute -right-48 bottom-0 size-[28rem] rounded-full bg-[radial-gradient(closest-side,rgb(126_166_255/0.18),transparent)]" />
        </div>

        {/*
         * Below lg the hero fills the first screen (a minimum, so short phones still fit): text,
         * one full-width action, then the vehicle photo taking the rest of the height. From lg the
         * bottom padding is the booking card's overlap plus a 32px gap, so the card sits 32px below
         * the last line of the hero.
         */}
        <div className="container-page flex flex-col pt-[calc(var(--header-height)+1rem)] pb-6 max-lg:min-h-svh lg:pt-[calc(var(--header-height)+4rem)] lg:pb-44">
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
              Tell us where and when, and we send you a quote before you book.
              <span className="max-lg:hidden">
                {" "}
                Landing late? We follow your flight, so your driver is there when you land.
              </span>
            </p>
          </Reveal>
          {/* Phones and tablets: the hero's one action. CSS smooth scrolling honours reduced motion. */}
          <Reveal onLoad delay={0.15 + afterHeadline} className="mt-6 lg:hidden">
            <Button asChild className="h-13 w-full px-7 sm:w-auto">
              <a href="#booking">
                Get a quote
                <ArrowDown aria-hidden className="size-4" />
              </a>
            </Button>
          </Reveal>

          <Reveal
            onLoad
            fade={false}
            delay={0.2 + afterHeadline}
            className="relative mt-6 min-h-48 flex-1 overflow-hidden rounded-lg bg-night shadow-heavy ring-1 ring-white/10 lg:hidden"
          >
            <Image
              src={heroVehicle.image}
              alt={heroVehicle.imageAlt}
              fill
              priority
              sizes="(min-width: 1024px) 16px, calc(100vw - 2.5rem)"
              className="object-cover object-[62%_55%]"
            />
            <div
              aria-hidden
              className="absolute inset-0 bg-linear-to-t from-night/85 via-night/10 to-night/30"
            />
            <ul className="absolute top-3 left-3 flex flex-wrap gap-2 pr-3 text-xs font-semibold">
              {heroChips.map(({ icon: Icon, label }) => (
                <li
                  key={label}
                  className="inline-flex items-center gap-1.5 rounded-full glass-dark px-3 py-1.5"
                >
                  <Icon aria-hidden className="size-3.5 text-accent" />
                  {label}
                </li>
              ))}
            </ul>
            <p className="absolute right-20 bottom-3 left-4 text-sm">
              <span className="font-heading font-extrabold">{heroVehicle.name}</span>
              <span className="text-foreground/80"> · {heroVehicle.example}</span>
            </p>
          </Reveal>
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
