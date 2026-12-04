import type { Metadata } from "next";

import { AskAboutVehicle, FleetHelp } from "@/components/fleet-section";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/reveal";
import { VehiclePhoto } from "@/components/vehicle-photo";
import { fleet } from "@/config/content";
import { cn, pageMetadata } from "@/lib/utils";

export const metadata: Metadata = pageMetadata(
  "/fleet",
  "Fleet: Saloon, Estate, Executive and Minibus",
  "Choose a saloon, estate, executive car or minibus for your Manchester Airport transfer. Passengers and luggage for each, with an estimated price before you book.",
);

export default function FleetPage() {
  return (
    <main id="main" className="flex-1">
      <PageHero
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Fleet", path: "/fleet" },
        ]}
        title="The right car for your group and your luggage."
        lead="Saloon, estate, executive and minibus. We send the vehicle you choose, or one of a similar size."
      />

      <section aria-label="Our vehicles" className="section-y">
        <div className="container-page grid gap-section">
          {fleet.map((vehicle, index) => {
            const imageFirst = index % 2 === 0;
            return (
              <article
                key={vehicle.slug}
                aria-labelledby={`vehicle-${vehicle.slug}`}
                className="grid-page gap-y-6 lg:items-center"
              >
                <Reveal
                  fade={index !== 0}
                  className={cn(
                    "col-span-12 lg:col-span-7 lg:row-start-1",
                    imageFirst ? "lg:col-start-1" : "lg:col-start-6",
                  )}
                >
                  <div className="flex aspect-[3/2] items-center rounded-lg bg-muted px-[6%]">
                    <VehiclePhoto
                      vehicle={vehicle.slug}
                      priority={index === 0}
                      // 88% of the box (6% padding each side): the full container below lg, 7 of
                      // 12 columns from lg, capped by the 1280px container.
                      sizes="(min-width: 1280px) 596px, (min-width: 1024px) calc(51.4vw - 61px), (min-width: 768px) calc(88vw - 56px), calc(88vw - 35px)"
                    />
                  </div>
                </Reveal>

                <Reveal
                  className={cn(
                    "col-span-12 lg:col-span-4 lg:row-start-1",
                    imageFirst ? "lg:col-start-9" : "lg:col-start-1",
                  )}
                >
                  <p className="eyebrow text-muted-foreground tabular-nums">
                    {String(index + 1).padStart(2, "0")} / {String(fleet.length).padStart(2, "0")}
                  </p>
                  <h2 id={`vehicle-${vehicle.slug}`} className="mt-4 type-h2">
                    {vehicle.name}
                  </h2>
                  <p className="mt-2 text-muted-foreground">{vehicle.example}</p>
                  <p className="mt-5 type-lead">{vehicle.description}</p>
                  <dl className="mt-6 grid grid-cols-2 border-y">
                    <div className="py-4 pr-4">
                      <dt className="text-sm text-muted-foreground">Passengers</dt>
                      <dd className="mt-1 font-heading type-h3 font-bold tabular-nums">
                        {vehicle.passengers}
                      </dd>
                    </div>
                    <div className="border-l py-4 pl-6">
                      <dt className="text-sm text-muted-foreground">Bags</dt>
                      <dd className="mt-1 font-heading type-h3 font-bold tabular-nums">
                        {vehicle.bags}
                      </dd>
                    </div>
                  </dl>
                  <AskAboutVehicle name={vehicle.name} className="mt-3" />
                </Reveal>
              </article>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="choosing-heading" className="border-t bg-subtle section-y">
        <Reveal className="container-page grid-page gap-y-head">
          <h2 id="choosing-heading" className="col-span-12 type-h2 lg:col-span-5">
            How we choose the vehicle.
          </h2>
          <div className="col-span-12 lg:col-span-6 lg:col-start-7">
            <p className="type-lead">
              We match the car to your passengers and your luggage. Tell us how many people are
              travelling and how many cases you have.
            </p>
            <p className="mt-5 text-muted-foreground">
              We send the vehicle you choose, or one of a similar size. You see an estimated price
              before you book.
            </p>
            <FleetHelp className="mt-8 border-t pt-6" />
          </div>
        </Reveal>
      </section>
    </main>
  );
}
