import { BookingCard } from "@/components/booking-card";
import { CtaPair } from "@/components/cta-buttons";
import { ParallaxImage } from "@/components/parallax-image";
import { MaskLine, Reveal } from "@/components/reveal";
import { siteConfig } from "@/config/site";
import { noBreak } from "@/lib/utils";

const { airport } = siteConfig;

const headline = ["Relax, your ride to", airport.name, "is sorted."];
const LINE_STAGGER = 0.08;
const afterHeadline = headline.length * LINE_STAGGER;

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
            imageClassName="object-cover object-[60%_45%]"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-linear-to-b from-night/70 via-night/55 to-night/85 lg:bg-linear-to-r lg:from-night/90 lg:via-night/60 lg:to-night/20"
          />
          {/* A soft blue bloom behind the headline. */}
          <div
            aria-hidden
            className="absolute -top-1/4 -left-1/4 size-[60rem] max-w-none rounded-full bg-[radial-gradient(closest-side,rgb(31_94_255/0.35),transparent)]"
          />
        </div>

        {/*
         * The bottom padding is the booking card's overlap plus a 32px gap, so the card always sits
         * 32px below the last line of the hero. Full height only from lg.
         */}
        <div className="container-page flex flex-col pt-[calc(var(--header-height)+2.5rem)] pb-32 lg:min-h-[min(100svh,56rem)] lg:justify-center lg:pt-[calc(var(--header-height)+4rem)] lg:pb-44">
          <Reveal onLoad>
            <p className="eyebrow text-foreground/80">
              {airport.terminals.map(noBreak).join(" and ")}
            </p>
          </Reveal>
          <h1 id="hero-heading" className="mt-5 max-w-4xl type-hero font-bold">
            {headline.map((line, index) => (
              <MaskLine
                key={line}
                delay={0.1 + index * LINE_STAGGER}
                className={index === headline.length - 1 ? "text-accent" : undefined}
              >
                {index > 0 && " "}
                {line}
              </MaskLine>
            ))}
          </h1>
          <Reveal onLoad fade={false} delay={0.2 + afterHeadline}>
            <p className="mt-6 max-w-xl type-lead text-foreground/85">
              Tell us where and when, and we send you a quote before you book. Landing late? We
              follow your flight, so your driver is there when you land.
            </p>
          </Reveal>
          {/* Phones get the booking card and the floating buttons instead of a second pair. */}
          <Reveal onLoad delay={0.3 + afterHeadline} className="hidden lg:block">
            <CtaPair className="mt-8" />
          </Reveal>
        </div>
      </div>

      <div id="booking" className="relative z-10 container-page -mt-24 lg:-mt-36">
        <Reveal onLoad delay={0.45 + afterHeadline}>
          <BookingCard />
        </Reveal>
      </div>
    </section>
  );
}
