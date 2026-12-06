import { Briefcase, Users } from "lucide-react";

import { ArrowLink } from "@/components/arrow-link";
import { CtaPair } from "@/components/cta-buttons";
import { Reveal, RevealItem, RevealList } from "@/components/reveal";
import { SnapCarousel } from "@/components/snap-carousel";
import { TiltCard } from "@/components/tilt-card";
import { VehiclePhoto } from "@/components/vehicle-photo";
import { fleet } from "@/config/content";
import { FIXED_MILES, formatPrice } from "@/lib/pricing";

const lowestFare = Math.min(...fleet.map((vehicle) => vehicle.fromPrice));
import { cn } from "@/lib/utils";

/** The per-vehicle link to the booking form on the home page. */
export function BookVehicle({ name, className }: { name: string; className?: string }) {
  return (
    <ArrowLink href="/#booking" className={className}>
      Book this car
      <span className="sr-only"> ({name})</span>
    </ArrowLink>
  );
}

/** "From £35 for the first 10 miles, then £1.80 a mile" */
export function VehiclePriceLine({
  fromPrice,
  perMile,
  className,
}: {
  fromPrice: number;
  perMile: number;
  className?: string;
}) {
  return (
    <p className={cn("text-sm text-muted-foreground", className)}>
      <span className="font-heading text-base font-extrabold text-foreground">
        From {formatPrice(fromPrice)}
      </span>{" "}
      for the first {FIXED_MILES} miles, then £{perMile.toFixed(2)} a mile
    </p>
  );
}

/**
 * One line and one pair of buttons for visitors who have not settled on a vehicle. Below lg only:
 * from lg the sticky header carries the pair.
 */
export function FleetHelp({ className }: { className?: string }) {
  return (
    <Reveal className={cn("lg:hidden", className)}>
      <p className="font-heading text-lg font-extrabold">
        Not sure which car? Tell us how many people and bags.
      </p>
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
            <h2 id="fleet-heading" className="type-h2">
              Pick the car that fits your luggage.
            </h2>
          </div>
          <div className="col-span-12 lg:col-span-4 lg:col-start-9">
            <p className="max-w-md type-lead text-muted-foreground">
              Prices from {formatPrice(lowestFare)}. You see the full price for your journey before
              you book.
            </p>
            <ArrowLink href="/fleet" className="mt-4">
              See the fleet
            </ArrowLink>
          </div>
        </Reveal>

        {/*
         * A swipeable row below lg, where each card is 82% of the screen so the next one peeks in;
         * a four-column grid above it. The list is as wide as its cards so the end padding shows.
         */}
        <SnapCarousel count={fleet.length} className="mt-head">
          <RevealList className="flex w-max gap-grid lg:grid lg:w-auto lg:grid-cols-4">
            {fleet.map((vehicle) => (
              <RevealItem key={vehicle.slug} className="w-[82vw] snap-start sm:w-[45vw] lg:w-auto">
                <TiltCard className="h-full rounded-lg bg-card shadow-heavy ring-1 ring-border can-hover:hover:shadow-lift">
                  <article
                    aria-labelledby={`fleet-${vehicle.slug}`}
                    className="flex h-full flex-col p-3"
                  >
                    <div className="overflow-hidden rounded-md">
                      <VehiclePhoto
                        vehicle={vehicle.slug}
                        // The card less its 12px padding: 82vw cards, 45vw from sm, four columns
                        // from lg, capped by the 1280px container.
                        sizes="(min-width: 1280px) 274px, (min-width: 1024px) calc(25vw - 48px), (min-width: 640px) calc(45vw - 24px), calc(82vw - 24px)"
                      />
                    </div>
                    <div className="flex flex-1 flex-col px-3 pt-4 pb-3 sm:pt-6">
                      <h3
                        id={`fleet-${vehicle.slug}`}
                        className="font-heading type-h3 font-extrabold"
                      >
                        {vehicle.name}
                      </h3>
                      <p className="mt-1 text-sm text-muted-foreground">{vehicle.example}</p>
                      <dl className="mt-4 flex flex-wrap gap-2 text-sm sm:mt-5">
                        <div className="flex items-center gap-2 rounded-full bg-tint px-3 py-1.5 text-primary">
                          <dt>
                            <Users aria-hidden className="size-4" />
                            <span className="sr-only">Passengers</span>
                          </dt>
                          <dd className="font-bold tabular-nums">
                            {vehicle.passengers}
                            <span aria-hidden className="font-medium">
                              {" "}
                              seats
                            </span>
                          </dd>
                        </div>
                        <div className="flex items-center gap-2 rounded-full bg-tint px-3 py-1.5 text-primary">
                          <dt>
                            <Briefcase aria-hidden className="size-4" />
                            <span className="sr-only">Bags</span>
                          </dt>
                          <dd className="font-bold tabular-nums">
                            {vehicle.bags}
                            <span aria-hidden className="font-medium">
                              {" "}
                              bags
                            </span>
                          </dd>
                        </div>
                      </dl>
                      <p className="mt-5 text-muted-foreground max-sm:hidden">
                        {vehicle.description}
                      </p>
                      <VehiclePriceLine
                        fromPrice={vehicle.fromPrice}
                        perMile={vehicle.perMile}
                        className="mt-4"
                      />
                      <div className="mt-auto pt-4">
                        <BookVehicle name={vehicle.name} className="-mb-3" />
                      </div>
                    </div>
                  </article>
                </TiltCard>
              </RevealItem>
            ))}
          </RevealList>
        </SnapCarousel>

        <FleetHelp className="mt-head" />
      </div>
    </section>
  );
}
