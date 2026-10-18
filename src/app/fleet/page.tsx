import type { Metadata } from "next";
import Image from "next/image";
import { MessageCircle } from "lucide-react";

import { FinalCta } from "@/components/final-cta";
import { MobileCtaBar } from "@/components/mobile-cta-bar";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { fleet } from "@/config/content";
import { buildVehicleWhatsAppUrl } from "@/lib/booking-search";
import { cn, pageMetadata } from "@/lib/utils";

export const metadata: Metadata = pageMetadata(
  "/fleet",
  "Fleet: Saloon, Estate, Executive and MPV",
  "Choose a saloon, estate, executive car or MPV for your Manchester Airport transfer. Passengers and luggage for each, with a fixed fare confirmed before you book.",
);

export default function FleetPage() {
  return (
    <>
      <main id="main" className="flex-1">
        <PageHero
          breadcrumbs={[
            { name: "Home", path: "/" },
            { name: "Fleet", path: "/fleet" },
          ]}
          title="The right car for your group and your luggage."
          lead="Saloon, estate, executive and MPV. We send the vehicle you choose, or one of a similar size."
        />

        <section aria-label="Our vehicles" className="section-y">
          <div className="container-page grid gap-24 lg:gap-40">
            {fleet.map((vehicle, index) => {
              const imageFirst = index % 2 === 0;
              return (
                <article
                  key={vehicle.slug}
                  aria-labelledby={`vehicle-${vehicle.slug}`}
                  className="grid-page gap-y-8 lg:items-center"
                >
                  <Reveal
                    fade={index !== 0}
                    className={cn(
                      "col-span-12 lg:col-span-7 lg:row-start-1",
                      imageFirst ? "lg:col-start-1" : "lg:col-start-6",
                    )}
                  >
                    <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-muted">
                      <Image
                        src={vehicle.image}
                        alt={vehicle.imageAlt}
                        fill
                        priority={index === 0}
                        sizes="(min-width: 1280px) 680px, (min-width: 1024px) 55vw, 100vw"
                        className="object-cover"
                        style={{ objectPosition: vehicle.imagePosition }}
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
                    <p className="mt-6 type-lead">{vehicle.description}</p>
                    <dl className="mt-8 grid grid-cols-2 border-y">
                      <div className="py-4 pr-4">
                        <dt className="text-sm text-muted-foreground">Passengers</dt>
                        <dd className="mt-1 font-heading type-h3 tabular-nums">
                          {vehicle.passengers}
                        </dd>
                      </div>
                      <div className="border-l py-4 pl-6">
                        <dt className="text-sm text-muted-foreground">Bags</dt>
                        <dd className="mt-1 font-heading type-h3 tabular-nums">{vehicle.bags}</dd>
                      </div>
                    </dl>
                    <Button asChild variant="accent" size="lg" className="mt-8">
                      <a
                        href={buildVehicleWhatsAppUrl(vehicle.name)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <MessageCircle aria-hidden />
                        Ask about this vehicle
                        <span className="sr-only">: {vehicle.name}, on WhatsApp</span>
                      </a>
                    </Button>
                  </Reveal>
                </article>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="choosing-heading" className="border-t bg-card section-y">
          <Reveal className="container-page grid-page gap-y-8">
            <h2 id="choosing-heading" className="col-span-12 type-h2 lg:col-span-5">
              How we choose the vehicle.
            </h2>
            <div className="col-span-12 lg:col-span-6 lg:col-start-7">
              <p className="type-lead">
                We match the car to your passengers and your luggage. Tell us how many people are
                travelling and how many cases you have.
              </p>
              <p className="mt-6 text-muted-foreground">
                We send the vehicle you choose, or one of a similar size. The fare is confirmed
                before you book.
              </p>
            </div>
          </Reveal>
        </section>

        <FinalCta />
      </main>
      <MobileCtaBar />
    </>
  );
}
