"use client";

import Link from "next/link";
import { m } from "motion/react";
import { X } from "lucide-react";

import { CtaPair } from "@/components/cta-buttons";
import { Logo } from "@/components/logo";
import { NavLink } from "@/components/nav-link";
import { EASE_OUT } from "@/components/reveal";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { siteConfig } from "@/config/site";

/* Large rows in the display face; the current page is champagne with a dot at the end of its row. */
const sheetLinkClass =
  "flex min-h-15 press items-center justify-between border-b py-2.5 font-heading text-[2rem] leading-tight text-foreground transition-[color,scale] duration-300 active:text-accent motion-reduce:transition-none aria-[current=page]:text-accent aria-[current=page]:after:size-2 aria-[current=page]:after:rounded-full aria-[current=page]:after:bg-accent aria-[current=page]:after:content-['']";

type MobileMenuSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Gets focus back when the sheet closes. */
  trigger: React.RefObject<HTMLButtonElement | null>;
};

/**
 * The full-screen menu. It is loaded on its own after the page, so the dialog code is not part of
 * the first download; see MobileMenu in site-header-client.
 */
export function MobileMenuSheet({ open, onOpenChange, trigger }: MobileMenuSheetProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        aria-describedby={undefined}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          trigger.current?.focus({ preventScroll: true });
        }}
        className="inset-0 flex h-dvh max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none bg-night p-0 text-base on-dark ring-0 duration-300 motion-reduce:animate-none sm:max-w-none lg:hidden data-open:zoom-in-100 data-closed:zoom-out-100"
      >
        <DialogTitle className="sr-only">Menu</DialogTitle>
        {/* Sits exactly where the navbar's own logo and button are, so nothing jumps on opening. */}
        <div className="shrink-0 px-3 pt-3">
          <div className="flex h-15 items-center justify-between pr-2 pl-4 sm:pl-5">
            <DialogClose asChild>
              <Link
                href="/"
                aria-label={`${siteConfig.name} home`}
                className="inline-flex h-12 items-center"
              >
                <Logo className="text-lg max-[22rem]:text-[0.9375rem] sm:text-xl" />
              </Link>
            </DialogClose>
            <DialogClose
              aria-label="Close menu"
              className="grid size-11 press place-items-center rounded-full bg-white/10 text-foreground transition-[background-color,scale] duration-300 hover:bg-white/20 motion-reduce:transition-none"
            >
              <X aria-hidden className="size-5" />
            </DialogClose>
          </div>
        </div>

        <nav aria-label="Mobile" className="container-page flex-1 overflow-y-auto py-6">
          <ul>
            {siteConfig.nav.map((item, index) => (
              <m.li
                key={item.href}
                data-reveal
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: EASE_OUT, delay: 0.05 + index * 0.05 }}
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

        <div className="container-page grid shrink-0 gap-3 pt-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
          <DialogClose asChild>
            <Link
              href="/#booking"
              className="flex h-14 press items-center justify-center rounded-full bg-champagne font-bold text-ink transition-[scale] duration-300 motion-reduce:transition-none"
            >
              Book a taxi
            </Link>
          </DialogClose>
          <CtaPair buttonClassName="flex-1" />
        </div>
      </DialogContent>
    </Dialog>
  );
}
