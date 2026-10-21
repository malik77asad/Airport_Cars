import { Clock, MessageCircle, PlaneLanding, ReceiptText, ShieldCheck } from "lucide-react";

import { ParallaxImage } from "@/components/parallax-image";
import { Reveal, RevealItem, RevealList } from "@/components/reveal";
import { siteConfig } from "@/config/site";
import { cn, noBreak } from "@/lib/utils";

const { airport } = siteConfig;

const reasons = [
  ...(siteConfig.licensed
    ? [
        {
          icon: ShieldCheck,
          title: "Licensed operator",
          body: `${siteConfig.name} is a licensed private hire operator working from ${airport.name}.`,
        },
      ]
    : []),
  {
    icon: ReceiptText,
    title: "A quote before you book",
    body: "Send us the journey and we reply with the fare, so you know the price before you say yes.",
  },
  {
    icon: PlaneLanding,
    title: "We watch your flight",
    body: "On airport pickups we follow your flight, so your driver is there for when you actually land.",
  },
  {
    icon: Clock,
    title: "Open 24 hours",
    body: "An early flight or a midnight landing: we answer the phone and WhatsApp day and night.",
  },
  {
    icon: MessageCircle,
    title: "Book in one message",
    body: "No app and no account. Send your journey on WhatsApp or give us a call.",
  },
];

// With an odd number of reasons, the last card spans both columns so the grid has no hole.
const lastSpans = reasons.length % 2 === 1;

export function WhyChooseUs() {
  return (
    <section id="why-us" aria-labelledby="why-us-heading" className="section-y">
      <div className="container-page">
        <Reveal className="grid-page gap-y-8 lg:items-end">
          <div className="col-span-12 lg:col-span-7">
            <p className="eyebrow text-accent">Why people book us</p>
            <h2 id="why-us-heading" className="mt-6 type-h2">
              The calm part of your trip.
            </h2>
          </div>
          <p className="col-span-12 max-w-md type-lead text-muted-foreground lg:col-span-5 lg:col-start-8 lg:justify-self-end">
            Airports are stressful enough. Getting there should not be. Here is what you can count
            on with every booking.
          </p>
        </Reveal>

        <div className="mt-16 grid gap-4 lg:mt-24 lg:grid-cols-3 lg:gap-6">
          <Reveal className="relative isolate min-h-96 overflow-hidden rounded-lg bg-night on-dark lg:row-span-2 lg:min-h-0">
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
            <div className="absolute inset-x-0 bottom-0 p-8">
              <p className="font-heading type-h3 font-bold text-balance">
                {airport.terminals.map(noBreak).join(" or ")}, at any hour of the day.
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                Door to terminal, and terminal to door.
              </p>
            </div>
          </Reveal>

          <RevealList className="grid gap-4 sm:grid-cols-2 lg:col-span-2 lg:gap-6">
            {reasons.map(({ icon: Icon, title, body }) => (
              <RevealItem
                key={title}
                className={cn(
                  "group rounded-lg border bg-card p-8 shadow-soft transition-[translate,box-shadow] duration-500 ease-out-quart motion-reduce:transition-none can-hover:hover:-translate-y-1 can-hover:hover:shadow-lift motion-reduce:can-hover:hover:translate-y-0",
                  lastSpans && "last:sm:col-span-2",
                )}
              >
                <span
                  aria-hidden
                  className="grid size-12 place-items-center rounded-2xl bg-tint text-primary transition-colors duration-500 group-hover:bg-primary group-hover:text-primary-foreground"
                >
                  <Icon className="size-6" />
                </span>
                <h3 className="mt-6 font-heading type-h3 font-bold">{title}</h3>
                <p className="mt-2 text-muted-foreground">{body}</p>
              </RevealItem>
            ))}
          </RevealList>
        </div>
      </div>
    </section>
  );
}
