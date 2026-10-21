import Link from "next/link";

import { CtaPair } from "@/components/cta-buttons";
import { Logo } from "@/components/logo";
import { NavLink } from "@/components/nav-link";
import { areaPath, areas } from "@/config/content";
import { contactLinks, siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

const { contact } = siteConfig;
const linkClass =
  "inline-flex min-h-12 items-center text-muted-foreground transition-colors duration-300 hover:text-foreground lg:min-h-10";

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

export function SiteFooter() {
  // The bottom padding keeps the last line clear of the floating contact buttons.
  return (
    <footer className="bg-night pb-20 on-dark text-muted-foreground lg:pb-24">
      <div className="container-page grid-page gap-y-16 py-24 lg:py-32">
        <div className="col-span-12 sm:col-span-6 lg:col-span-3">
          <Link
            href="/"
            aria-label={`${siteConfig.name} home`}
            className="inline-flex h-12 items-center"
          >
            <Logo className="text-2xl" />
          </Link>
          <p className="mt-6 max-w-xs">Airport taxis to and from {siteConfig.airport.name}.</p>
        </div>

        <nav aria-label="Footer" className="col-span-6 sm:col-span-3 lg:col-span-2">
          <FooterHeading>Explore</FooterHeading>
          <ul className="mt-4">
            {siteConfig.nav.map((item) => (
              <li key={item.href}>
                <NavLink href={item.href} className={linkClass}>
                  <span className="link-underline">{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Areas we cover" className="col-span-6 sm:col-span-3 lg:col-span-2">
          <FooterHeading>Areas we cover</FooterHeading>
          <ul className="mt-4">
            {areas.map((area) => (
              <li key={area.slug}>
                <Link href={areaPath(area.slug)} className={linkClass}>
                  <span className="link-underline">{area.area}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="col-span-12 lg:col-span-5">
          <FooterHeading>Contact</FooterHeading>
          <a
            href={contactLinks.phone}
            className="mt-6 inline-flex min-h-12 items-center font-heading type-h2 font-bold whitespace-nowrap text-foreground tabular-nums"
          >
            <span className="sr-only">Call </span>
            <span className="link-underline">{contact.phone.display}</span>
          </a>
          <CtaPair size="sm" className="mt-6" />
          {contact.email && (
            <a href={contactLinks.email} className={cn(linkClass, "mt-4")}>
              <span className="link-underline">{contact.email}</span>
            </a>
          )}
          <p className="mt-6">
            Operating from {siteConfig.airport.name}.
            <br />
            Open 24 hours, every day.
          </p>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="container-page flex flex-col gap-4 py-8 text-sm lg:flex-row lg:items-center lg:justify-between">
          <p>
            &copy; {new Date().getFullYear()} {siteConfig.name}
            {legalLine && ` · ${legalLine}`}
          </p>
          <nav aria-label="Legal">
            <ul className="flex gap-8">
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
