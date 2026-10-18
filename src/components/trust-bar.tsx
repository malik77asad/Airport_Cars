import { siteConfig } from "@/config/site";

const items = [
  ...(siteConfig.licensed ? ["Licensed operator"] : []),
  "Fixed price confirmed before you book",
  "Open 24 hours",
  "Flight monitoring on airport pickups",
];

export function TrustBar() {
  return (
    <section
      aria-label="Why book with us"
      className="border-b border-white/10 bg-brand-navy-deep pt-32 pb-8 on-dark lg:pt-8"
    >
      <ul className="container-page grid gap-y-4 sm:grid-cols-2 sm:gap-y-6 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none">
        {items.map((title) => (
          <li
            key={title}
            className="flex items-center border-white/15 text-sm font-medium text-white/80 sm:pr-4 sm:even:border-l sm:even:pl-8 lg:border-l lg:px-8 lg:first:border-l-0 lg:first:pl-0"
          >
            {title}
          </li>
        ))}
      </ul>
    </section>
  );
}
