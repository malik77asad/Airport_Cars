import Image from "next/image";

import { BookingCard } from "@/components/booking-card";
import { siteConfig } from "@/config/site";

export function Hero() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate overflow-hidden bg-brand-navy text-white"
    >
      {/* Below lg the hero stacks and grows tall, so the photo covers the top part only and
          fades into navy behind the booking card; sizes lets the 3:2 photo cover that 576px-tall frame. */}
      <div className="absolute inset-x-0 top-0 -z-10 h-[36rem] lg:inset-y-0 lg:h-auto">
        <Image
          src="/images/hero.jpg"
          alt="View from an aircraft window of the wing tip above a busy motorway lined with trees"
          fill
          priority
          fetchPriority="high"
          sizes="(max-width: 863px) 864px, 100vw"
          className="object-cover object-[45%_45%]"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-linear-to-b from-brand-navy/70 via-brand-navy/80 to-brand-navy lg:bg-linear-to-r lg:from-brand-navy/90 lg:via-brand-navy/70 lg:to-brand-navy/45"
        />
      </div>

      <div className="mx-auto grid max-w-7xl gap-12 px-4 pt-14 pb-12 sm:px-6 sm:pt-20 sm:pb-16 lg:grid-cols-[minmax(0,1fr)_28rem] lg:items-end lg:gap-16 lg:px-8 lg:pt-32 lg:pb-24">
        <div className="max-w-2xl animate-in duration-700 ease-out fade-in slide-in-from-bottom-3 motion-reduce:animate-none">
          <h1
            id="hero-heading"
            className="text-[2.5rem] leading-[1.05] tracking-[-0.02em] sm:text-6xl lg:text-[4.25rem]"
          >
            Taxis to and from {siteConfig.airport.name}, at a fixed price.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/80">
            Tell us where you are going and when. We confirm the fare before you book, and for
            airport pickups we follow your flight so your driver is there when you land.
          </p>
        </div>

        <div id="booking">
          <BookingCard />
        </div>
      </div>
    </section>
  );
}
