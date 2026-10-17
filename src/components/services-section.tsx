import { services } from "@/config/content";
import { siteConfig } from "@/config/site";

export function ServicesSection() {
  return (
    <section id="services" aria-labelledby="services-heading" className="py-16 sm:py-24">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
        <div className="lg:col-span-4">
          <h2
            id="services-heading"
            className="text-4xl leading-tight tracking-[-0.015em] sm:text-5xl"
          >
            What we do
          </h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-muted-foreground">
            We take people to and from {siteConfig.airport.name}, from one passenger with a carry-on
            to a group with a week of luggage.
          </p>
        </div>

        <ul className="border-b lg:col-span-8">
          {services.map(({ id, title, description }) => (
            <li
              key={id}
              className="grid gap-2 border-t py-6 sm:grid-cols-[14rem_minmax(0,1fr)] sm:gap-8"
            >
              <h3 className="text-lg">{title}</h3>
              <p className="leading-relaxed text-muted-foreground">{description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
