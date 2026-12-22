import { ArrowLink } from "@/components/arrow-link";
import { RevealItem, RevealList } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { ServiceTile } from "@/components/service-visual";
import { services } from "@/config/content";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

/** The first and last services take half the row, so the six tiles close into one block. */
const isWide = (index: number) => index === 0 || index === services.length - 1;

export function ServicesSection() {
  return (
    <section id="services" aria-labelledby="services-heading" className="section-y">
      <div className="container-page">
        <SectionHeading id="services-heading" title="Whatever the trip, we can help.">
          <p className="max-w-md type-lead text-muted-foreground">
            To and from {siteConfig.airport.name}, or from one town to another. Tell us what you
            need and we’ll sort the rest.
          </p>
          <ArrowLink href="/services" className="mt-3">
            See all services
          </ArrowLink>
        </SectionHeading>

        <RevealList className="mt-head grid grid-cols-2 gap-3 sm:gap-grid lg:grid-cols-4">
          {services.map((service, index) => (
            <RevealItem key={service.id} className={cn(isWide(index) && "col-span-2")}>
              <ServiceTile service={service} wide={isWide(index)} />
            </RevealItem>
          ))}
        </RevealList>
      </div>
    </section>
  );
}
