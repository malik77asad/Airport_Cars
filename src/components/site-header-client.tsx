"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { m, useMotionValueEvent, useScroll } from "motion/react";
import { Menu, MessageCircle, Phone, X } from "lucide-react";

import { Logo } from "@/components/logo";
import { NavLink } from "@/components/nav-link";
import { EASE_OUT } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { contactLinks, siteConfig } from "@/config/site";
import { buildGeneralWhatsAppUrl } from "@/lib/booking-search";

const SOLID_AFTER_PX = 40;

/*
 * On the home page the header floats transparently over the hero photo and turns solid navy once
 * the page has scrolled a little; every other page starts solid. A thin amber bar under it shows
 * how far down the page the visitor is.
 */
export function HeaderShell({ children }: { children: React.ReactNode }) {
  const overHero = usePathname() === "/";
  const { scrollY, scrollYProgress } = useScroll();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setScrolled(scrollY.get() > SOLID_AFTER_PX);
  }, [scrollY]);
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > SOLID_AFTER_PX));

  return (
    <header
      data-solid={!overHero || scrolled ? "" : undefined}
      className="sticky top-0 z-40 h-(--header-height) border-b border-transparent on-dark transition-[background-color,border-color] duration-500 ease-out-quart data-solid:border-white/10 data-solid:bg-brand-navy motion-reduce:transition-none"
    >
      {children}
      <m.span
        aria-hidden
        style={{ scaleX: scrollYProgress }}
        className="absolute inset-x-0 -bottom-px h-0.5 origin-left bg-brand-amber"
      />
    </header>
  );
}

const sheetLinkClass =
  "flex min-h-16 items-center justify-between border-b border-white/10 font-heading type-h3 text-white/80 aria-[current=page]:text-brand-amber";

export function MobileMenu() {
  const { phone } = siteConfig.contact;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="-mr-2 lg:hidden" aria-label="Open menu">
          <Menu aria-hidden className="size-6" />
        </Button>
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        aria-describedby={undefined}
        className="inset-0 flex h-dvh max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none bg-brand-navy p-0 on-dark text-white ring-0 duration-300 motion-reduce:animate-none sm:max-w-none lg:hidden data-open:zoom-in-100 data-closed:zoom-out-100"
      >
        <DialogTitle className="sr-only">Menu</DialogTitle>
        <div className="container-page flex h-(--header-height) shrink-0 items-center justify-between border-b border-white/10">
          <DialogClose asChild>
            <Link
              href="/"
              aria-label={`${siteConfig.name} home`}
              className="inline-flex h-12 items-center"
            >
              <Logo className="text-xl" />
            </Link>
          </DialogClose>
          <DialogClose asChild>
            <Button variant="ghost" size="icon" className="-mr-2" aria-label="Close menu">
              <X aria-hidden className="size-6" />
            </Button>
          </DialogClose>
        </div>

        <nav aria-label="Mobile" className="container-page flex-1 overflow-y-auto py-8">
          <ul>
            {siteConfig.nav.map((item, index) => (
              <m.li
                key={item.href}
                data-reveal
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: EASE_OUT, delay: 0.1 + index * 0.06 }}
              >
                <DialogClose asChild>
                  <NavLink href={item.href} className={sheetLinkClass}>
                    {item.label}
                  </NavLink>
                </DialogClose>
              </m.li>
            ))}
          </ul>
        </nav>

        <div className="container-page grid shrink-0 gap-4 border-t border-white/10 pt-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:grid-cols-2">
          <Button asChild variant="accent" size="lg">
            <a href={buildGeneralWhatsAppUrl()} target="_blank" rel="noopener noreferrer">
              <MessageCircle aria-hidden />
              WhatsApp us
            </a>
          </Button>
          <Button asChild variant="outline-light" size="lg">
            <a href={contactLinks.phone}>
              <Phone aria-hidden />
              Call {phone.display}
            </a>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
