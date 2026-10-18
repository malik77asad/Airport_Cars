import { ArrowLink } from "@/components/arrow-link";
import { Reveal, RevealItem, RevealList } from "@/components/reveal";
import { services } from "@/config/content";
import { siteConfig } from "@/config/site";
import { noBreak } from "@/lib/utils";

const { airport } = siteConfig;

export function ServicesSection() {
  return (
    <section id="services" aria-labelledby="services-heading" className="section-y">
      <div className="container-page grid-page gap-y-16">
        <Reveal className="col-span-12 lg:col-span-5">
          <p className="eyebrow text-muted-foreground">What we do</p>
          <h2 id="services-heading" className="mt-6 type-h2">
            Based at the airport. Booked by message.
          </h2>
          <p className="mt-8 max-w-md type-lead text-muted-foreground">
            {siteConfig.name} is {siteConfig.licensed ? "a licensed operator" : "an operator"}{" "}
            working from {airport.name}. We drive people between home and{" "}
            {airport.terminals.map(noBreak).join(" or ")}, day and night.
          </p>
          <p className="mt-6 max-w-md text-muted-foreground">
            Send us the journey and we reply with a fixed fare. That is the price you pay, whatever
            the traffic does on the day.
          </p>
          <ArrowLink href="/services" className="mt-6">
            All services
          </ArrowLink>
        </Reveal>

        <RevealList ordered className="col-span-12 border-b lg:col-span-7">
          {services.map(({ id, title, description }, index) => (
            <RevealItem
              key={id}
              className="grid grid-cols-[3rem_minmax(0,1fr)] items-baseline gap-x-4 border-t py-8 sm:grid-cols-[5rem_minmax(0,1fr)] sm:gap-x-8"
            >
              <span
                aria-hidden
                className="font-heading type-lead text-muted-foreground tabular-nums"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="font-heading type-h3 font-normal">{title}</h3>
                <p className="mt-2 text-muted-foreground">{description}</p>
              </div>
            </RevealItem>
          ))}
        </RevealList>
      </div>
    </section>
  );
}
