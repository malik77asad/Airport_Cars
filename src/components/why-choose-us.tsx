import { Clock, PlaneLanding, ReceiptText, ShieldCheck } from "lucide-react";

import { Reveal, RevealItem, RevealList } from "@/components/reveal";
import { VehiclePhoto } from "@/components/vehicle-photo";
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
    title: "See your price before you book",
    body: "An estimate up front. Waiting time or a change of route can affect the final fare.",
  },
  {
    icon: PlaneLanding,
    title: "Flight monitoring",
    body: "On airport pickups, planned around when you land.",
  },
  {
    icon: Clock,
    title: "Open 24 hours",
    body: "Call or WhatsApp us any time, including for the 5am flight.",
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
            Airports are stressful enough. Getting there shouldn’t be.
          </p>
        </Reveal>

        <div className="mt-head grid gap-grid lg:grid-cols-3">
          {/* The photo card is desktop only; phones go straight to the four points. */}
          <Reveal className="hidden flex-col overflow-hidden rounded-lg bg-night on-dark lg:row-span-2 lg:flex">
            <div className="flex flex-1 items-center px-6 pt-8">
              {/*
               * A soft pool of light on the ground line keeps the white car from floating on the dark
               * panel (a dark shadow would not show here). It is placed from the photo's box, not the
               * car, so it suits any of the four photos. Sized for the 1200 × 451 canvas: the glow is
               * centred just above the wheels (which sit 1.55% of the height from the bottom) and
               * is 8% of the photo's width tall.
               */}
              <div className="relative w-full">
                <div
                  aria-hidden
                  className="absolute inset-x-[4%] -bottom-[5.8%] h-[21%] bg-[radial-gradient(closest-side,rgb(255_255_255/0.16),transparent)]"
                />
                {/* One third of the container less the 24px padding each side; the panel is lg-only. */}
                <VehiclePhoto
                  vehicle="executive"
                  sizes="(min-width: 1280px) 331px, calc(33.4vw - 96px)"
                  className="relative"
                />
              </div>
            </div>
            <div className="p-6 lg:p-8">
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
                    featured ? "border-transparent bg-night text-white" : "bg-card",
                    lastSpans && "last:col-span-2",
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      "grid size-10 place-items-center rounded-md sm:size-12",
                      featured ? "bg-white/12 text-white" : "bg-muted text-foreground",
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
                      featured ? "text-white/80" : "text-muted-foreground",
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
