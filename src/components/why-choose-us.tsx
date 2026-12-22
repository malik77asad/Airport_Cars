import Image from "next/image";
import { Clock, PlaneLanding, ReceiptText, ShieldCheck } from "lucide-react";

import { Reveal, RevealItem, RevealList } from "@/components/reveal";
import { siteConfig } from "@/config/site";
import { noBreak } from "@/lib/utils";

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

/** One tall picture and the four promises set as a plain, ruled list beside it. */
export function WhyChooseUs() {
  return (
    <section id="why-us" aria-labelledby="why-us-heading" className="bg-subtle section-y">
      <div className="container-page grid-page gap-y-10 lg:items-stretch">
        <Reveal className="col-span-12 lg:col-span-6">
          <figure className="relative isolate flex h-92 flex-col justify-end overflow-hidden rounded-lg bg-night p-6 on-dark sm:h-96 lg:h-full lg:min-h-[38rem] lg:p-10">
            <Image
              src="/images/aircraft-climb.webp"
              alt="An airliner climbing above the clouds at dusk"
              fill
              sizes="(min-width: 1280px) 576px, (min-width: 1024px) 46vw, 100vw"
              className="-z-20 object-cover object-[35%_50%]"
            />
            <div
              aria-hidden
              className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-linear-to-t from-night/90 to-transparent"
            />
            <figcaption>
              <p className="font-heading text-2xl leading-tight text-balance lg:text-[2.125rem]">
                {airport.terminals.map(noBreak).join(" or ")}, door to door.
              </p>
              <p className="mt-2.5 max-w-md text-[0.9375rem] leading-relaxed text-foreground/80">
                We collect you from home and drop you at the terminal, or the other way round.
              </p>
            </figcaption>
          </figure>
        </Reveal>

        <div className="col-span-12 flex flex-col lg:col-span-5 lg:col-start-8 lg:py-4">
          <Reveal>
            <h2 id="why-us-heading" className="type-h2">
              The calm part of your trip.
            </h2>
            <p className="mt-4 max-w-md type-lead text-muted-foreground">
              Airports are stressful enough. Getting there shouldn’t be.
            </p>
          </Reveal>
          <RevealList className="mt-8 border-b lg:mt-auto lg:pt-12">
            {reasons.map(({ icon: Icon, title, body }) => (
              <RevealItem key={title} className="flex gap-5 border-t py-5.5 lg:gap-7 lg:py-6">
                <Icon
                  aria-hidden
                  strokeWidth={1.25}
                  className="mt-0.5 size-8 shrink-0 text-accent"
                />
                <div>
                  <h3 className="font-heading text-xl leading-snug font-normal lg:text-[1.375rem]">
                    {title}
                  </h3>
                  <p className="mt-1 text-[0.9375rem] leading-relaxed text-muted-foreground">
                    {body}
                  </p>
                </div>
              </RevealItem>
            ))}
          </RevealList>
        </div>
      </div>
    </section>
  );
}
