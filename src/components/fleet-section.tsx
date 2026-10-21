import Image from "next/image";
import { Briefcase, Users } from "lucide-react";

import { ArrowLink } from "@/components/arrow-link";
import { CtaPair } from "@/components/cta-buttons";
import { Reveal, RevealItem, RevealList } from "@/components/reveal";
import { TiltCard } from "@/components/tilt-card";
import { fleet } from "@/config/content";
import { buildVehicleWhatsAppUrl } from "@/lib/booking-search";

/** The quiet per-vehicle link: opens WhatsApp with the vehicle named in the message. */
export function AskAboutVehicle({ name, className }: { name: string; className?: string }) {
  return (
    <ArrowLink href={buildVehicleWhatsAppUrl(name)} external className={className}>
      Ask about this car
      <span className="sr-only"> ({name}) on WhatsApp</span>
    </ArrowLink>
  );
}

/** One line and one pair of buttons for visitors who have not settled on a vehicle. */
export function FleetHelp({ className }: { className?: string }) {
  return (
    <Reveal className={className}>
      <p className="font-semibold">Not sure which car? Tell us how many people and bags.</p>
      <CtaPair className="mt-4" />
    </Reveal>
  );
}

export function FleetSection() {
  return (
    <section id="fleet" aria-labelledby="fleet-heading" className="bg-subtle section-y">
      <div className="container-page">
        <Reveal className="grid-page gap-y-5 lg:items-end">
          <div className="col-span-12 lg:col-span-7">
            <p className="eyebrow text-accent">The fleet</p>
            <h2 id="fleet-heading" className="mt-4 type-h2">
              Pick the car that fits your luggage.
            </h2>
          </div>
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
        <RevealList className="-mx-gutter mt-head flex snap-x snap-mandatory scroll-px-gutter gap-grid overflow-x-auto px-gutter pt-2 pb-6 lg:mx-0 lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-0 lg:pb-0">
          {fleet.map((vehicle) => (
            <RevealItem
              key={vehicle.slug}
              className="w-[82%] shrink-0 snap-start sm:w-[45%] lg:w-auto"
            >
              <TiltCard className="h-full rounded-lg bg-card shadow-soft ring-1 ring-border can-hover:hover:shadow-lift">
                <article
                  aria-labelledby={`fleet-${vehicle.slug}`}
                  className="flex h-full flex-col p-3"
                >
                  <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-muted">
                    <Image
                      src={vehicle.image}
                      alt={vehicle.imageAlt}
                      fill
                      sizes="(min-width: 1280px) 290px, (min-width: 1024px) 22vw, (min-width: 640px) 45vw, 82vw"
                      className="object-cover"
                      style={{ objectPosition: vehicle.imagePosition }}
                    />
                  </div>
                  <div className="flex flex-1 flex-col px-3 pt-6 pb-3">
                    <h3 id={`fleet-${vehicle.slug}`} className="font-heading type-h3 font-bold">
                      {vehicle.name}
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">{vehicle.example}</p>
                    <dl className="mt-5 flex flex-wrap gap-2 text-sm">
                      <div className="flex items-center gap-2 rounded-full bg-muted px-3 py-1.5">
                        <dt>
                          <Users aria-hidden className="size-4 text-accent" />
                          <span className="sr-only">Passengers</span>
                        </dt>
                        <dd className="font-semibold tabular-nums">
                          {vehicle.passengers}
                          <span aria-hidden className="font-normal text-muted-foreground">
                            {" "}
                            seats
                          </span>
                        </dd>
                      </div>
                      <div className="flex items-center gap-2 rounded-full bg-muted px-3 py-1.5">
                        <dt>
                          <Briefcase aria-hidden className="size-4 text-accent" />
                          <span className="sr-only">Bags</span>
                        </dt>
                        <dd className="font-semibold tabular-nums">
                          {vehicle.bags}
                          <span aria-hidden className="font-normal text-muted-foreground">
                            {" "}
                            bags
                          </span>
                        </dd>
                      </div>
                    </dl>
                    <p className="mt-5 text-muted-foreground">{vehicle.description}</p>
                    <div className="mt-auto pt-4">
                      <AskAboutVehicle name={vehicle.name} className="-mb-3" />
                    </div>
                  </div>
                </article>
              </TiltCard>
            </RevealItem>
          ))}
        </RevealList>

        <FleetHelp className="mt-head" />
      </div>
    </section>
  );
}
