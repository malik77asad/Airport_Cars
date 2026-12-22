import Link from "next/link";

import { PhoneMark, WhatsAppMark } from "@/components/cta-buttons";
import { Logo } from "@/components/logo";
import { NavTrack } from "@/components/nav-track";
import { MobileMenu, NavPill } from "@/components/site-header-client";
import { contactLinks, siteConfig } from "@/config/site";
import { buildGeneralWhatsAppUrl } from "@/lib/booking-search";
import { cn } from "@/lib/utils";

const { contact, name } = siteConfig;

const roundLinkClass =
  "grid size-11 press place-items-center rounded-full transition-[background-color,scale] duration-300 ease-out-quart hover:bg-white/10 motion-reduce:transition-none";

/** The navbar's one filled button, and the only solid champagne on the page. */
export function BookLink({ className }: { className?: string }) {
  return (
    <Link
      href="/#booking"
      className={cn(
        "inline-flex h-11 shrink-0 press items-center rounded-full bg-champagne px-5 text-sm font-bold whitespace-nowrap text-ink transition-[background-color,scale] duration-300 ease-out-quart select-none hover:bg-champagne-hover motion-reduce:transition-none max-[22rem]:px-4 lg:h-12 lg:px-6",
        className,
      )}
    >
      Book<span className="max-sm:sr-only">&nbsp;a taxi</span>
    </Link>
  );
}

/*
 * The floating navbar: one smoked pill over every page, holding the logo, the page links with
 * their sliding indicator, Call and WhatsApp, and the booking button. Below lg the links move into
 * a full-screen menu and the floating contact buttons take over Call and WhatsApp.
 */
export function SiteHeader() {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-3 pt-3 on-dark lg:px-6 lg:pt-5">
      <NavPill>
        <Link
          href="/"
          aria-label={`${name} home`}
          className="inline-flex h-12 shrink-0 items-center rounded-full"
        >
          <Logo className="text-lg max-[22rem]:text-[0.9375rem] sm:text-xl xl:text-[1.375rem]" />
        </Link>

        <NavTrack items={siteConfig.nav} />

        <div className="flex shrink-0 items-center gap-1">
          <a href={contactLinks.phone} className={cn(roundLinkClass, "max-lg:hidden")}>
            <PhoneMark />
            <span className="sr-only">
              Call {name} on {contact.phone.display}
            </span>
          </a>
          <a
            href={buildGeneralWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(roundLinkClass, "mr-1 max-lg:hidden")}
          >
            <WhatsAppMark />
            <span className="sr-only">Message {name} on WhatsApp</span>
          </a>
          <BookLink />
          <MobileMenu />
        </div>
      </NavPill>
    </header>
  );
}
