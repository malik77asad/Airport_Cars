import Link from "next/link";
import { Luggage, Users } from "lucide-react";

import { ArrowLink } from "@/components/arrow-link";
import { CtaPair } from "@/components/cta-buttons";
import { Reveal, RevealItem, RevealList } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { SnapCarousel } from "@/components/snap-carousel";
import { Button, ButtonArrow } from "@/components/ui/button";
import { VehiclePhoto } from "@/components/vehicle-photo";
import { fleet } from "@/config/content";
import { FIXED_MILES, formatPrice } from "@/lib/pricing";
import { cn } from "@/lib/utils";

const lowestFare = Math.min(...fleet.map((vehicle) => vehicle.fromPrice));

/** The per-vehicle button to the booking form on the home page. */
export function BookVehicle({ name, className }: { name: string; className?: string }) {
  return (
    <Button asChild className={className}>
      <Link href="/#booking">
        Book this car
        <span className="sr-only"> ({name})</span>
        <ButtonArrow />
      </Link>
    </Button>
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
    <p className={cn("text-sm leading-snug text-muted-foreground", className)}>
      <span className="block font-heading text-[2rem] leading-tight text-foreground">
        <span className="text-xl">From </span>
        {formatPrice(fromPrice)}
      </span>{" "}
      for the first {FIXED_MILES} miles, then £{perMile.toFixed(2)} a mile
    </p>
  );
}

/** Seats and bags, with an icon each. */
export function VehicleCapacity({
  passengers,
  bags,
  className,
}: {
  passengers: number;
  bags: number;
  className?: string;
}) {
  const facts = [
    { icon: Users, term: "Passengers", value: passengers, unit: "seats" },
    { icon: Luggage, term: "Bags", value: bags, unit: "bags" },
  ];
  return (
    <dl className={cn("flex flex-wrap gap-x-7 gap-y-2", className)}>
      {facts.map(({ icon: Icon, term, value, unit }) => (
        <div key={term} className="flex items-center gap-2.5">
          <dt>
            <Icon aria-hidden strokeWidth={1.5} className="size-5 text-accent" />
            <span className="sr-only">{term}</span>
          </dt>
          <dd className="font-semibold tabular-nums">
            {value} <span aria-hidden>{unit}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * One line and one pair of buttons for visitors who have not settled on a vehicle. Below lg only:
 * from lg the navbar carries the pair.
 */
export function FleetHelp({ className }: { className?: string }) {
  return (
    <Reveal className={cn("lg:hidden", className)}>
      <p className="font-heading text-xl leading-snug">
        Not sure which car? Tell us how many people and bags.
      </p>
      <CtaPair className="mt-4" />
    </Reveal>
  );
}

/*
 * The showroom: four large studio panels, wide and narrow in turn. Below lg they become a row to
 * swipe, each 86% of the screen so the next car peeks in.
 */
export function FleetSection() {
  return (
    <section id="fleet" aria-labelledby="fleet-heading" className="section-y">
      <div className="container-page">
        <SectionHeading id="fleet-heading" title="Pick the car that fits your luggage.">
          <p className="max-w-md type-lead text-muted-foreground">
            Prices from {formatPrice(lowestFare)}. You see the full price for your journey before
            you book.
          </p>
          <ArrowLink href="/fleet" className="mt-3">
            See the fleet
          </ArrowLink>
        </SectionHeading>

        <SnapCarousel count={fleet.length} className="mt-head">
          <RevealList className="flex w-max gap-grid lg:grid lg:w-auto lg:grid-cols-12">
            {fleet.map((vehicle, index) => {
              // 7 + 5 columns, then 5 + 7.
              const wide = index % 4 === 0 || index % 4 === 3;
              return (
                <RevealItem
                  key={vehicle.slug}
                  className={cn(
                    "w-[86vw] snap-start sm:w-[60vw] lg:w-auto",
                    wide ? "lg:col-span-7" : "lg:col-span-5",
                  )}
                >
                  <article
                    aria-labelledby={`fleet-${vehicle.slug}`}
                    className="group flex h-full flex-col overflow-hidden rounded-lg bg-card ring-1 ring-border transition-shadow duration-700 ease-out-quart motion-reduce:transition-none can-hover:hover:shadow-lift"
                  >
                    <div className="flex h-56 items-end justify-center px-[5%] pb-3 studio sm:h-72 lg:h-[23rem] lg:pb-6">
                      <VehiclePhoto
                        vehicle={vehicle.slug}
                        sizes="(min-width: 1280px) 600px, (min-width: 1024px) 50vw, (min-width: 640px) 54vw, 78vw"
                        className="max-h-full w-auto max-w-full transition-transform duration-1000 ease-out-quart motion-reduce:transition-none can-hover:group-hover:scale-[1.025]"
                      />
                    </div>
                    <div className="flex flex-1 flex-col gap-6 p-5.5 sm:p-7 lg:p-8">
                      <div
                        className={cn(
                          "flex flex-1 flex-col gap-5",
                          wide && "lg:flex-row lg:justify-between lg:gap-10",
                        )}
                      >
                        <div>
                          <h3
                            id={`fleet-${vehicle.slug}`}
                            className="font-heading text-[2rem] leading-tight font-normal"
                          >
                            {vehicle.name}
                          </h3>
                          <p className="mt-1.5 text-sm text-muted-foreground">{vehicle.example}</p>
                          <p className="mt-4 max-w-sm">{vehicle.description}</p>
                        </div>
                        <VehiclePriceLine
                          fromPrice={vehicle.fromPrice}
                          perMile={vehicle.perMile}
                          className={cn("shrink-0", wide && "lg:w-48")}
                        />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-5 border-t pt-5.5">
                        <VehicleCapacity passengers={vehicle.passengers} bags={vehicle.bags} />
                        <BookVehicle name={vehicle.name} />
                      </div>
                    </div>
                  </article>
                </RevealItem>
              );
            })}
          </RevealList>
        </SnapCarousel>

        <FleetHelp className="mt-head" />
      </div>
    </section>
  );
}
