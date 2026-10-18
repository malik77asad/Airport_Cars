import { MessageCircle, Phone } from "lucide-react";

import { BookingCard } from "@/components/booking-card";
import { ParallaxImage } from "@/components/parallax-image";
import { MaskLine, Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { contactLinks, siteConfig } from "@/config/site";
import { buildGeneralWhatsAppUrl } from "@/lib/booking-search";
import { noBreak } from "@/lib/utils";

const { airport } = siteConfig;

const headline = ["Taxis to and from", `${airport.name},`, "at a fixed price."];
const LINE_STAGGER = 0.08;
const afterHeadline = headline.length * LINE_STAGGER;

export function Hero() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate -mt-(--header-height) bg-brand-navy on-dark"
    >
      {/* Below lg the photo fills the first screen only; the booking card follows on navy. */}
      <div className="absolute inset-x-0 top-0 -z-10 h-svh lg:h-full">
        <ParallaxImage
          mode="hero"
          settle
          src="/images/hero.jpg"
          alt="View from an aircraft window of the wing tip above a busy motorway lined with trees"
          priority
          fetchPriority="high"
          sizes="(max-width: 1023px) 150vw, 100vw"
          imageClassName="object-cover object-[60%_45%]"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-linear-to-b from-brand-navy/55 via-brand-navy/75 to-brand-navy lg:bg-linear-to-r lg:from-brand-navy/90 lg:via-brand-navy/65 lg:to-brand-navy/40"
        />
      </div>

      <div className="container-page grid-page gap-y-12 pt-(--header-height) lg:min-h-svh lg:content-end lg:items-end lg:pb-16">
        <div className="col-span-12 flex flex-col justify-end pt-24 md:min-h-[calc(100svh-var(--header-height))] md:pt-0 md:pb-16 lg:col-span-7 lg:min-h-0 lg:pb-0">
          <Reveal onLoad>
            <p className="eyebrow text-white/70">{airport.terminals.map(noBreak).join(" and ")}</p>
          </Reveal>
          <h1 id="hero-heading" className="mt-6 type-hero">
            {headline.map((line, index) => (
              <MaskLine
                key={line}
                delay={0.1 + index * LINE_STAGGER}
                className={index === headline.length - 1 ? "text-brand-amber" : undefined}
              >
                {index > 0 && " "}
                {line}
              </MaskLine>
            ))}
          </h1>
          <Reveal onLoad fade={false} delay={0.2 + afterHeadline}>
            <p className="mt-8 max-w-xl type-lead text-white/80">
              Tell us where and when. We confirm the fare before you book, and on airport pickups we
              follow your flight so your driver is there when you land.
            </p>
          </Reveal>
          <Reveal onLoad delay={0.3 + afterHeadline}>
            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Button asChild variant="accent" size="lg">
                <a href={buildGeneralWhatsAppUrl()} target="_blank" rel="noopener noreferrer">
                  <MessageCircle aria-hidden />
                  WhatsApp us
                </a>
              </Button>
              <Button asChild variant="outline-light" size="lg">
                <a href={contactLinks.phone}>
                  <Phone aria-hidden />
                  Call {siteConfig.contact.phone.display}
                </a>
              </Button>
            </div>
          </Reveal>
        </div>

        <div
          id="booking"
          className="relative z-10 col-span-12 -mb-20 md:col-span-9 lg:col-span-5 lg:mb-0"
        >
          <Reveal onLoad delay={0.45 + afterHeadline}>
            <BookingCard />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
