import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";

import { Logo } from "@/components/logo";
import { areaPath, areas } from "@/config/content";
import { contactLinks, siteConfig } from "@/config/site";
import { buildGeneralWhatsAppUrl } from "@/lib/booking-search";

const { contact } = siteConfig;
const linkClass =
  "inline-flex min-h-11 items-center gap-2.5 rounded-md text-white/75 transition-colors hover:text-white focus-visible:ring-3 focus-visible:ring-white/60 focus-visible:outline-none";

function FooterHeading({ children }: { children: React.ReactNode }) {
  return <h2 className="font-sans text-sm font-semibold text-white">{children}</h2>;
}

const legalLine = [
  siteConfig.licensed && "Licensed private hire operator",
  siteConfig.companyName,
  siteConfig.companyNumber && `Company no. ${siteConfig.companyNumber}`,
]
  .filter(Boolean)
  .join(" · ");

export function SiteFooter() {
  return (
    <footer className="bg-brand-navy text-white/75">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 lg:px-8 lg:py-16 xl:grid-cols-[1.4fr_1fr_1.4fr_1fr_0.8fr]">
        <div className="grid content-start gap-4">
          <Link
            href="/"
            aria-label={`${siteConfig.name} home`}
            className="w-fit rounded-md focus-visible:ring-3 focus-visible:ring-white/60 focus-visible:outline-none"
          >
            <Logo variant="dark" className="text-2xl" />
          </Link>
          <p className="max-w-xs text-sm">{siteConfig.tagline}</p>
        </div>

        <nav aria-label="Footer" className="grid content-start gap-3">
          <FooterHeading>Quick links</FooterHeading>
          <ul>
            {siteConfig.nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={linkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="grid content-start gap-3">
          <FooterHeading>Contact</FooterHeading>
          <ul>
            <li>
              <a href={contactLinks.phone} className={linkClass}>
                <Phone aria-hidden className="size-4 shrink-0" />
                {contact.phone.display}
              </a>
            </li>
            <li>
              <a
                href={buildGeneralWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className={linkClass}
              >
                <MessageCircle aria-hidden className="size-4 shrink-0" />
                WhatsApp {contact.phone.display}
              </a>
            </li>
            {contact.email && (
              <li>
                <a href={contactLinks.email} className={linkClass}>
                  <Mail aria-hidden className="size-4 shrink-0" />
                  {contact.email}
                </a>
              </li>
            )}
          </ul>
          <p className="flex gap-2.5 text-sm">
            <MapPin aria-hidden className="mt-0.5 size-4 shrink-0" />
            <span>Operating from {siteConfig.airport.name}</span>
          </p>
        </div>

        <nav aria-label="Areas we cover" className="grid content-start gap-3">
          <FooterHeading>Areas we cover</FooterHeading>
          <ul>
            {areas.map((area) => (
              <li key={area.slug}>
                <Link href={areaPath(area.slug)} className={linkClass}>
                  {area.area}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Legal" className="grid content-start gap-3">
          <FooterHeading>Legal</FooterHeading>
          <ul>
            {siteConfig.legalLinks.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={linkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-xs sm:flex-row sm:justify-between sm:px-6 lg:px-8">
          <p>
            &copy; {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
          </p>
          {legalLine && <p>{legalLine}</p>}
        </div>
      </div>
    </footer>
  );
}
