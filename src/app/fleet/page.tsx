import type { Metadata } from "next";

import { BookVehicle, FleetHelp, VehiclePriceLine } from "@/components/fleet-section";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/reveal";
import { photoCredits, VehiclePhoto } from "@/components/vehicle-photo";
import { fleet } from "@/config/content";
import { POSTCODE_DATA_CREDIT } from "@/lib/postcodes";
import { cn, pageMetadata } from "@/lib/utils";

export const metadata: Metadata = pageMetadata(
  "/fleet",
  "Fleet: Saloon, Estate, Executive and Minibus",
  "Saloon, estate, executive car or minibus. Passengers, luggage, the cars in each class and their prices, with your full price shown before you book online.",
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
        <div className="container-page grid gap-16 lg:gap-28">
          {fleet.map((vehicle, index) => {
            const imageFirst = index % 2 === 0;
            return (
              <article
                key={vehicle.slug}
                aria-labelledby={`vehicle-${vehicle.slug}`}
                className="grid-page gap-y-7 lg:items-center"
              >
                <Reveal
                  fade={index !== 0}
                  className={cn(
                    "col-span-12 lg:col-span-7 lg:row-start-1",
                    imageFirst ? "lg:col-start-1" : "lg:col-start-6",
                  )}
                >
                  <div className="flex items-end justify-center overflow-hidden rounded-lg px-[5%] pt-8 pb-5 studio lg:h-[30rem] lg:items-center lg:pt-10">
                    <VehiclePhoto
                      vehicle={vehicle.slug}
                      priority={index === 0}
                      // The panel's 90%: the full container below lg, 7 of 12 columns from lg,
                      // capped by the 1280px container.
                      sizes="(min-width: 1280px) 610px, (min-width: 1024px) 50vw, 84vw"
                    />
                  </div>
                </Reveal>

                <Reveal
                  className={cn(
                    "col-span-12 lg:col-span-4 lg:row-start-1",
                    imageFirst ? "lg:col-start-9" : "lg:col-start-1",
                  )}
                >
                  <h2 id={`vehicle-${vehicle.slug}`} className="type-h2">
                    {vehicle.name}
                  </h2>
                  <p className="mt-2 text-muted-foreground">{vehicle.example}</p>
                  <p className="mt-5 type-lead">{vehicle.description}</p>
                  <dl className="mt-7 grid grid-cols-2 border-y">
                    <div className="py-5 pr-4">
                      <dt className="text-sm text-muted-foreground">Passengers</dt>
                      <dd className="mt-1 font-heading text-[2.5rem] leading-none">
                        {vehicle.passengers}
                      </dd>
                    </div>
                    <div className="border-l py-5 pl-6">
                      <dt className="text-sm text-muted-foreground">Bags</dt>
                      <dd className="mt-1 font-heading text-[2.5rem] leading-none">
                        {vehicle.bags}
                      </dd>
                    </div>
                  </dl>
                  <VehiclePriceLine
                    fromPrice={vehicle.fromPrice}
                    perMile={vehicle.perMile}
                    className="mt-6"
                  />
                  <BookVehicle name={vehicle.name} className="mt-6" />
                </Reveal>
              </article>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="choosing-heading" className="bg-subtle section-y">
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
              We send a car from the class you book, and you can say which car you prefer. You see
              the full price before you book.
            </p>
            <FleetHelp className="mt-8 border-t pt-6" />
          </div>
        </Reveal>
      </section>

      <section
        id="photo-credits"
        aria-labelledby="photo-credits-heading"
        className="scroll-mt-24 py-14 lg:py-20"
      >
        <div className="container-page text-sm text-muted-foreground">
          <h2 id="photo-credits-heading" className="text-2xl text-foreground">
            Photo and data credits
          </h2>
          <p className="mt-2 max-w-prose">
            The photos show an example car of each class. The car that collects you may be a
            different make, model or colour from the same class. The aircraft, sky and road pictures
            are illustrations made for this site.
          </p>
          <ul className="mt-3 grid max-w-prose gap-1.5">
            {photoCredits.map((credit) => (
              <li key={credit.source}>
                <a href={credit.source} rel="noopener" className="link-underline">
                  {credit.title}
                </a>{" "}
                by {credit.author},{" "}
                <a href={credit.license.url} rel="noopener license" className="link-underline">
                  {credit.license.name}
                </a>
                , {credit.changes}.
              </li>
            ))}
          </ul>
          <h3 className="mt-8 font-heading text-xl font-normal text-foreground">
            Address and route data
          </h3>
          <p className="mt-2 max-w-prose">
            Postcodes and towns come from{" "}
            <a href="https://postcodes.io" rel="noopener" className="link-underline">
              postcodes.io
            </a>
            . {POSTCODE_DATA_CREDIT} Street addresses and road distances come from{" "}
            <a href="https://openrouteservice.org" rel="noopener" className="link-underline">
              openrouteservice.org
            </a>{" "}
            by HeiGIT, with map data ©{" "}
            <a
              href="https://www.openstreetmap.org/copyright"
              rel="noopener"
              className="link-underline"
            >
              OpenStreetMap contributors
            </a>
            .
          </p>
        </div>
      </section>
    </main>
  );
}
