import Link from "next/link";
import { Phone } from "lucide-react";

import { Logo } from "@/components/logo";
import { NavLink } from "@/components/nav-link";
import { areaPath, areas } from "@/config/content";
import { contactLinks, siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

const { contact } = siteConfig;
const linkClass =
  "inline-flex min-h-12 items-center max-lg:min-h-11 text-muted-foreground transition-colors duration-300 hover:text-foreground active:text-foreground";

function FooterHeading({ children }: { children: React.ReactNode }) {
  return <h2 className="eyebrow text-muted-foreground">{children}</h2>;
}

const legalLine = [
  siteConfig.licensed && "Licensed private hire operator",
  siteConfig.companyName,
  siteConfig.companyNumber && `Company no. ${siteConfig.companyNumber}`,
]
  .filter(Boolean)
  .join(" · ");

/*
 * Brand and contact first, then the two link lists side by side on phones. The footer has no
 * Call and WhatsApp pair: on phones the final call to action above it carries the pair and the
 * footer keeps just the phone number as one large tap target; from lg the sticky header carries
 * the pair. Below lg the floating contact buttons sit on the right edge, so the legal bar keeps a
 * right padding wide enough to stay clear of them; the right-hand column on desktop holds only
 * short area names.
 */
export function SiteFooter() {
  return (
    <footer
      data-fab-zone
      className="bg-night on-dark text-muted-foreground max-sm:border-t max-sm:border-border"
    >
      <div className="container-page grid grid-cols-2 gap-x-8 gap-y-6 pt-8 pb-8 sm:gap-y-8 sm:pt-10 sm:pb-10 lg:grid-cols-[1.3fr_1.3fr_0.8fr_1fr] lg:gap-x-12 lg:pt-18 lg:pb-16">
        <div className="col-span-2 lg:col-span-1">
          <Link
            href="/"
            aria-label={`${siteConfig.name} home`}
            className="inline-flex h-12 items-center"
          >
            <Logo className="text-2xl" />
          </Link>
          <p className="mt-3 max-w-xs">
            Airport transfers and town-to-town taxis from {siteConfig.airport.name}.
          </p>
        </div>

        <div className="col-span-2 lg:col-span-1">
          <FooterHeading>Contact</FooterHeading>
          <a
            href={contactLinks.phone}
            className="mt-3 inline-flex min-h-12 items-center gap-2 text-lg font-semibold text-foreground tabular-nums max-lg:text-2xl"
          >
            <Phone aria-hidden className="size-4 text-accent" />
            <span className="sr-only">Call </span>
            <span className="link-underline">{contact.phone.display}</span>
          </a>
          {contact.email && (
            <a href={contactLinks.email} className={cn(linkClass, "flex")}>
              <span className="link-underline">{contact.email}</span>
            </a>
          )}
          <p className="mt-1">Operating from {siteConfig.airport.name}.</p>
        </div>

        <nav aria-label="Footer">
          <FooterHeading>Explore</FooterHeading>
          <ul className="mt-2">
            {siteConfig.nav.map((item) => (
              <li key={item.href}>
                <NavLink href={item.href} className={linkClass}>
                  <span className="link-underline">{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Areas we cover">
          <FooterHeading>Areas we cover</FooterHeading>
          <ul className="mt-2">
            {areas.map((area) => (
              <li key={area.slug}>
                <Link href={areaPath(area.slug)} className={linkClass}>
                  <span className="link-underline">{area.area}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-border">
        <div className="container-page flex flex-col gap-x-8 py-4 text-sm max-lg:pr-24 sm:flex-row sm:items-center sm:justify-between lg:py-5">
          <p className="py-2">
            &copy; {new Date().getFullYear()} {siteConfig.name}
            {legalLine && ` · ${legalLine}`}
            {" · Built by Soon Core"}
          </p>
          <nav aria-label="Legal">
            <ul className="flex gap-6">
              {siteConfig.legalLinks.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={linkClass}>
                    <span className="link-underline">{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
