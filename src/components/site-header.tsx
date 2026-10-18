import Link from "next/link";
import { MessageCircle } from "lucide-react";

import { Logo } from "@/components/logo";
import { NavLink } from "@/components/nav-link";
import { HeaderShell, MobileMenu } from "@/components/site-header-client";
import { Button } from "@/components/ui/button";
import { contactLinks, siteConfig } from "@/config/site";
import { buildGeneralWhatsAppUrl } from "@/lib/booking-search";

export function SiteHeader() {
  return (
    <HeaderShell>
      <div className="container-page flex h-full items-center justify-between gap-8 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        <Link
          href="/"
          aria-label={`${siteConfig.name} home`}
          className="inline-flex h-12 w-fit items-center"
        >
          <Logo className="text-xl lg:text-2xl" />
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-8">
            {siteConfig.nav.map((item) => (
              <li key={item.href}>
                <NavLink
                  href={item.href}
                  className="inline-flex h-12 items-center text-sm font-medium text-white/80 transition-colors duration-300 hover:text-white aria-[current=page]:text-white"
                >
                  <span className="link-underline">{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden items-center justify-end gap-6 lg:flex">
          <a
            href={contactLinks.phone}
            className="inline-flex h-12 items-center text-sm font-semibold tabular-nums"
          >
            <span className="sr-only">Call </span>
            <span className="link-underline">{siteConfig.contact.phone.display}</span>
          </a>
          <Button asChild variant="accent" size="sm">
            <a href={buildGeneralWhatsAppUrl()} target="_blank" rel="noopener noreferrer">
              <MessageCircle aria-hidden className="size-4" />
              WhatsApp us
            </a>
          </Button>
        </div>

        <MobileMenu />
      </div>
    </HeaderShell>
  );
}
