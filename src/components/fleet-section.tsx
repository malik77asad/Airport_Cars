import Image from "next/image";
import { ArrowRight, Luggage, Users } from "lucide-react";

import { fleet } from "@/config/content";
import { siteConfig } from "@/config/site";
import { buildGeneralWhatsAppUrl } from "@/lib/booking-search";

export function FleetSection() {
  return (
    <section id="fleet" aria-labelledby="fleet-heading" className="border-t bg-card py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
          <h2 id="fleet-heading" className="text-4xl leading-tight tracking-[-0.015em] sm:text-5xl">
            Our cars
          </h2>
          <p className="max-w-md text-lg leading-relaxed text-muted-foreground">
            Choose the size that fits your group and your luggage. We send that vehicle or one of a
            similar size.
          </p>
        </div>

        <ul className="mt-12 grid gap-x-10 gap-y-14 sm:grid-cols-2">
          {fleet.map((vehicle) => (
            <li key={vehicle.slug}>
              <article aria-labelledby={`fleet-${vehicle.slug}`}>
                <div className="relative aspect-[3/2] overflow-hidden rounded-lg bg-muted">
                  <Image
                    src={vehicle.image}
                    alt={vehicle.imageAlt}
                    fill
                    sizes="(min-width: 1280px) 700px, (min-width: 640px) 60vw, 120vw"
                    className="object-cover"
                    style={{ objectPosition: vehicle.imagePosition }}
                  />
                </div>
                <div className="mt-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                  <h3 id={`fleet-${vehicle.slug}`} className="text-xl">
                    {vehicle.name}
                  </h3>
                  <p className="text-sm text-muted-foreground">{vehicle.example}</p>
                </div>
                <p className="mt-2 leading-relaxed text-muted-foreground">{vehicle.description}</p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t pt-4 text-sm">
                  <p className="flex items-center gap-5">
                    <span className="flex items-center gap-1.5">
                      <Users aria-hidden className="size-4 text-muted-foreground" />
                      {vehicle.passengers} passengers
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Luggage aria-hidden className="size-4 text-muted-foreground" />
                      {vehicle.bags} bags
                    </span>
                  </p>
                  <a
                    href={buildGeneralWhatsAppUrl(
                      `Hello ${siteConfig.name}, I am interested in the ${vehicle.name}. Please send me a fixed price quote.`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-1.5 font-semibold underline-offset-4 hover:underline"
                  >
                    Ask about this vehicle
                    <span className="sr-only">: {vehicle.name}, on WhatsApp</span>
                    <ArrowRight aria-hidden className="size-4" />
                  </a>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
