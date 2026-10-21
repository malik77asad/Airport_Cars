import { PlaneLanding, ReceiptText, ShieldCheck, TowerControl } from "lucide-react";

import { ParallaxImage } from "@/components/parallax-image";
import { Reveal, RevealItem, RevealList } from "@/components/reveal";
import { siteConfig } from "@/config/site";
import { cn, noBreak } from "@/lib/utils";

const { airport } = siteConfig;

// Approved claims only, one short line each.
const reasons = [
  ...(siteConfig.licensed
    ? [
        {
          icon: ShieldCheck,
          title: "Licensed operator",
          body: `A licensed private hire operator at ${airport.name}.`,
        },
      ]
    : []),
  {
    icon: ReceiptText,
    title: "Fare quoted before you book",
    body: "You know the price before you say yes.",
  },
  {
    icon: PlaneLanding,
    title: "Flight monitoring",
    body: "On airport pickups, planned around when you land.",
  },
  {
    icon: TowerControl,
    title: airport.terminals.map(noBreak).join(" and "),
    body: "Door to door, to and from either terminal.",
  },
];

// With an odd number of reasons, the last card spans both columns so the grid has no hole.
const lastSpans = reasons.length % 2 === 1;

export function WhyChooseUs() {
  return (
    <section id="why-us" aria-labelledby="why-us-heading" className="section-y">
      <div className="container-page">
        <Reveal className="grid-page gap-y-5 lg:items-end">
          <div className="col-span-12 lg:col-span-7">
            <p className="badge">Why {siteConfig.name}</p>
            <h2 id="why-us-heading" className="mt-4 type-h2">
              The calm part of your trip.
            </h2>
          </div>
          <p className="col-span-12 max-w-md type-lead text-muted-foreground max-lg:hidden lg:col-span-5 lg:col-start-8 lg:justify-self-end">
            Airports are stressful enough. Getting there should not be. Here is what you can count
            on with every booking.
          </p>
        </Reveal>

        <div className="mt-head grid gap-grid lg:grid-cols-3">
          {/* The photo card is desktop only; phones go straight to the four points. */}
          <Reveal className="relative isolate hidden overflow-hidden rounded-lg bg-night on-dark lg:row-span-2 lg:block">
            <ParallaxImage
              mode="band"
              src="/vehicles/executive.jpg"
              alt="Rear view of a white Mercedes-Benz E-Class saloon parked on a tarmac drive with trees behind"
              sizes="(min-width: 1024px) 400px, 100vw"
              imageClassName="object-cover object-[45%_50%]"
            />
            <div
              aria-hidden
              className="absolute inset-0 bg-linear-to-t from-night via-night/40 to-transparent"
            />
            <div className="absolute inset-x-0 bottom-0 p-6 lg:p-8">
              <p className="font-heading type-h3 font-extrabold text-balance">
                {airport.terminals.map(noBreak).join(" or ")}, door to door.
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                We collect you from home and drop you at the terminal, or the other way round.
              </p>
            </div>
          </Reveal>

          <RevealList className="grid grid-cols-2 gap-3 sm:gap-grid lg:col-span-2">
            {reasons.map(({ icon: Icon, title, body }, index) => {
              // The first point is set in solid blue to anchor the grid.
              const featured = index === 0;
              return (
                <RevealItem
                  key={title}
                  className={cn(
                    "group rounded-lg border p-4 shadow-heavy transition-[translate,box-shadow] duration-500 ease-out-quart motion-reduce:transition-none sm:p-6 can-hover:hover:-translate-y-1 can-hover:hover:shadow-lift motion-reduce:can-hover:hover:translate-y-0",
                    featured ? "border-transparent bg-primary text-primary-foreground" : "bg-card",
                    lastSpans && "last:col-span-2",
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      "grid size-10 place-items-center rounded-xl sm:size-12 sm:rounded-2xl",
                      featured
                        ? "bg-primary-foreground/15"
                        : "bg-primary text-primary-foreground shadow-[0_8px_18px_-8px_var(--brand-blue)]",
                    )}
                  >
                    <Icon className="size-5 sm:size-6" />
                  </span>
                  <h3 className="mt-3 font-heading text-base leading-snug font-extrabold sm:mt-5 sm:type-h3">
                    {title}
                  </h3>
                  <p
                    className={cn(
                      "mt-1 text-sm leading-snug sm:mt-2 sm:text-base sm:leading-relaxed",
                      featured ? "text-primary-foreground/90" : "text-muted-foreground",
                    )}
                  >
                    {body}
                  </p>
                </RevealItem>
              );
            })}
          </RevealList>
        </div>
      </div>
    </section>
  );
}
