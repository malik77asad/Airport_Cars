import { Baby, Briefcase, Plane, UserRound, UsersRound } from "lucide-react";

import { ArrowLink } from "@/components/arrow-link";
import { Reveal, RevealItem, RevealList } from "@/components/reveal";
import { services } from "@/config/content";
import { siteConfig } from "@/config/site";

const serviceIcons: Record<string, typeof Plane> = {
  "airport-transfers": Plane,
  "meet-and-greet": UserRound,
  "child-seats": Baby,
  "group-travel": UsersRound,
  "executive-corporate": Briefcase,
};

export function ServicesSection() {
  return (
    <section id="services" aria-labelledby="services-heading" className="bg-subtle section-y">
      <div className="container-page grid-page gap-y-16">
        <Reveal className="col-span-12 lg:col-span-4">
          <p className="eyebrow text-accent">What we do</p>
          <h2 id="services-heading" className="mt-6 type-h2">
            Whatever the trip, we can help.
          </h2>
          <p className="mt-8 max-w-md type-lead text-muted-foreground">
            We drive people between home and {siteConfig.airport.name}, day and night. Tell us what
            you need and we will sort the rest.
          </p>
          <ArrowLink href="/services" className="mt-6">
            All services
          </ArrowLink>
        </Reveal>

        <RevealList className="col-span-12 grid gap-4 sm:grid-cols-2 lg:col-span-8 lg:gap-6">
          {services.map(({ id, title, description }) => {
            const Icon = serviceIcons[id] ?? Plane;
            return (
              <RevealItem
                key={id}
                className="flex gap-5 rounded-lg border bg-card p-6 shadow-soft first:sm:col-span-2 lg:p-8"
              >
                <span
                  aria-hidden
                  className="grid size-12 shrink-0 place-items-center rounded-2xl bg-tint text-primary"
                >
                  <Icon className="size-6" />
                </span>
                <div>
                  <h3 className="font-heading type-h3 font-bold">{title}</h3>
                  <p className="mt-2 text-muted-foreground">{description}</p>
                </div>
              </RevealItem>
            );
          })}
        </RevealList>
      </div>
    </section>
  );
}
