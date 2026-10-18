import Image from "next/image";

import { ArrowLink } from "@/components/arrow-link";
import { WhatsAppButton } from "@/components/cta-buttons";
import { Reveal, RevealItem, RevealList } from "@/components/reveal";
import { fleet } from "@/config/content";
import { buildVehicleWhatsAppUrl } from "@/lib/booking-search";

export function FleetSection() {
  return (
    <section id="fleet" aria-labelledby="fleet-heading" className="on-light section-y">
      <div className="container-page">
        <Reveal className="grid-page gap-y-8 lg:items-end">
          <h2 id="fleet-heading" className="col-span-12 type-h2 lg:col-span-7">
            Pick the car that fits your luggage.
          </h2>
          <div className="col-span-12 lg:col-span-4 lg:col-start-9">
            <p className="max-w-md type-lead text-muted-foreground">
              We send the vehicle you choose, or one of a similar size.
            </p>
            <ArrowLink href="/fleet" className="mt-4">
              See the fleet
            </ArrowLink>
          </div>
        </Reveal>

        {/* A swipeable row below lg, a four-column grid above it. */}
        <RevealList className="-mx-gutter mt-16 flex snap-x snap-mandatory scroll-px-gutter gap-4 overflow-x-auto px-gutter pb-4 lg:mx-0 lg:mt-24 lg:grid lg:grid-cols-4 lg:gap-8 lg:overflow-visible lg:px-0 lg:pb-0">
          {fleet.map((vehicle) => (
            <RevealItem
              key={vehicle.slug}
              className="w-[80%] shrink-0 snap-start sm:w-[45%] lg:w-auto"
            >
              <article
                aria-labelledby={`fleet-${vehicle.slug}`}
                className="group flex h-full flex-col"
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-muted">
                  <Image
                    src={vehicle.image}
                    alt={vehicle.imageAlt}
                    fill
                    sizes="(min-width: 1280px) 280px, (min-width: 1024px) 22vw, (min-width: 640px) 45vw, 80vw"
                    className="object-cover transition-transform duration-700 ease-out-quart motion-reduce:transition-none can-hover:group-hover:scale-[1.04]"
                    style={{ objectPosition: vehicle.imagePosition }}
                  />
                </div>
                <h3 id={`fleet-${vehicle.slug}`} className="mt-6 font-heading type-h3">
                  {vehicle.name}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">{vehicle.example}</p>
                <p className="mt-4 text-muted-foreground">{vehicle.description}</p>
                <div className="mt-auto pt-6">
                  <dl className="flex gap-6 border-t pt-4 text-sm transition-transform duration-500 ease-out-quart motion-reduce:transition-none can-hover:translate-y-2 can-hover:group-hover:translate-y-0">
                    <div className="flex gap-2">
                      <dt className="text-muted-foreground">Passengers</dt>
                      <dd className="font-semibold tabular-nums">{vehicle.passengers}</dd>
                    </div>
                    <div className="flex gap-2">
                      <dt className="text-muted-foreground">Bags</dt>
                      <dd className="font-semibold tabular-nums">{vehicle.bags}</dd>
                    </div>
                  </dl>
                  <WhatsAppButton
                    href={buildVehicleWhatsAppUrl(vehicle.name)}
                    purpose={`to ask about the ${vehicle.name}`}
                    className="mt-4"
                  />
                </div>
              </article>
            </RevealItem>
          ))}
        </RevealList>
      </div>
    </section>
  );
}
