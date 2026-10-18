import Link from "next/link";

import { CallButton, WhatsAppButton } from "@/components/cta-buttons";
import { Logo } from "@/components/logo";
import { NavLink } from "@/components/nav-link";
import { HeaderShell, MobileMenu } from "@/components/site-header-client";
import { siteConfig } from "@/config/site";

export function SiteHeader() {
  return (
    <HeaderShell>
      <div className="container-page flex h-full items-center justify-between gap-6 xl:grid xl:grid-cols-[1fr_auto_1fr] xl:gap-8">
        <Link
          href="/"
          aria-label={`${siteConfig.name} home`}
          className="inline-flex h-12 w-fit items-center"
        >
          <Logo className="text-xl lg:text-2xl" />
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-6 xl:gap-8">
            {siteConfig.nav.map((item) => (
              <li key={item.href}>
                <NavLink
                  href={item.href}
                  className="inline-flex h-12 items-center text-sm font-semibold text-foreground/75 transition-colors duration-300 hover:text-foreground aria-[current=page]:text-foreground"
                >
                  <span className="link-underline">{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center justify-end gap-2 lg:gap-3">
          <div className="hidden items-center gap-3 lg:flex">
            <CallButton size="sm" />
            <WhatsAppButton size="sm" />
          </div>
          {/* Small screens: icon buttons from 400px; narrower phones rely on the bottom bar. */}
          <div className="hidden items-center gap-2 min-[400px]:flex lg:hidden">
            <CallButton size="icon" />
            <WhatsAppButton size="icon" />
          </div>
          <MobileMenu />
        </div>
      </div>
    </HeaderShell>
  );
}
