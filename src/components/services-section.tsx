import { Baby, Briefcase, Plane, Route, UserRound, UsersRound } from "lucide-react";

import { ArrowLink } from "@/components/arrow-link";
import { Reveal, RevealItem, RevealList } from "@/components/reveal";
import { services } from "@/config/content";
import { siteConfig } from "@/config/site";

const serviceIcons: Record<string, typeof Plane> = {
  "airport-transfers": Plane,
  "town-to-town": Route,
  "meet-and-greet": UserRound,
  "child-seats": Baby,
  "group-travel": UsersRound,
  "executive-corporate": Briefcase,
};

export function ServicesSection() {
  return (
    <section id="services" aria-labelledby="services-heading" className="bg-subtle section-y">
      <div className="container-page grid-page gap-y-head">
        <Reveal className="col-span-12 lg:col-span-4">
          <h2 id="services-heading" className="type-h2">
            Whatever the trip, we can help.
          </h2>
          <p className="mt-5 max-w-md type-lead text-muted-foreground max-lg:hidden">
            To and from {siteConfig.airport.name}, or from one town to another. Tell us what you
            need and we’ll sort the rest.
          </p>
          <ArrowLink href="/services" className="mt-2 lg:mt-4">
            See all services
          </ArrowLink>
        </Reveal>

        {/*
         * Phones: one card holding a compact list. From sm: a grid of cards, the first and last
         * full width so the four between them pair up.
         */}
        <RevealList className="col-span-12 grid rounded-lg border bg-card px-4 shadow-heavy sm:grid-cols-2 sm:gap-grid sm:border-0 sm:bg-transparent sm:px-0 sm:shadow-none lg:col-span-8">
          {services.map(({ id, title, summary, description }) => {
            const Icon = serviceIcons[id] ?? Plane;
            return (
              <RevealItem
                key={id}
                className="flex gap-4 py-4 not-last:border-b sm:gap-5 sm:rounded-lg sm:border sm:bg-card sm:p-6 sm:shadow-heavy first:sm:col-span-2 last:sm:col-span-2 lg:p-8"
              >
                <span
                  aria-hidden
                  className="grid size-10 shrink-0 place-items-center rounded-md bg-muted text-foreground sm:size-12"
                >
                  <Icon className="size-5 sm:size-6" />
                </span>
                <div>
                  <h3 className="font-heading text-base leading-snug font-extrabold sm:type-h3">
                    {title}
                  </h3>
                  <p className="mt-0.5 text-sm text-muted-foreground sm:hidden">{summary}</p>
                  <p className="mt-2 text-muted-foreground max-sm:hidden">{description}</p>
                </div>
              </RevealItem>
            );
          })}
        </RevealList>
      </div>
    </section>
  );
}
