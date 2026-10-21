"use client";

import Link from "next/link";
import { m } from "motion/react";
import { X } from "lucide-react";

import { CtaPair } from "@/components/cta-buttons";
import { Logo } from "@/components/logo";
import { NavLink } from "@/components/nav-link";
import { EASE_OUT } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { siteConfig } from "@/config/site";

/* 56px rows with 20px links; the current page is blue with a dot at the end of its row. */
const sheetLinkClass =
  "flex min-h-14 press items-center justify-between border-b font-heading text-xl font-bold text-foreground/80 transition-[color,scale] duration-300 active:text-foreground motion-reduce:transition-none aria-[current=page]:text-accent aria-[current=page]:after:size-2 aria-[current=page]:after:rounded-full aria-[current=page]:after:bg-accent aria-[current=page]:after:content-['']";

type MobileMenuSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Gets focus back when the sheet closes. */
  trigger: React.RefObject<HTMLButtonElement | null>;
};

/**
 * The full-screen menu sheet. It is loaded on its own after the page, so the dialog code is not
 * part of the first download; see MobileMenu in site-header-client.
 */
export function MobileMenuSheet({ open, onOpenChange, trigger }: MobileMenuSheetProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        aria-describedby={undefined}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          trigger.current?.focus();
        }}
        className="inset-0 flex h-dvh max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none bg-background p-0 text-foreground ring-0 duration-300 motion-reduce:animate-none sm:max-w-none lg:hidden data-open:zoom-in-100 data-closed:zoom-out-100"
      >
        <DialogTitle className="sr-only">Menu</DialogTitle>
        <div className="container-page flex h-(--header-height) shrink-0 items-center justify-between border-b">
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

        <nav aria-label="Mobile" className="container-page flex-1 overflow-y-auto py-6">
          <ul>
            {siteConfig.nav.map((item, index) => (
              <m.li
                key={item.href}
                data-reveal
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: EASE_OUT, delay: 0.05 + index * 0.05 }}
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

        <CtaPair
          className="container-page shrink-0 border-t pt-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))]"
          buttonClassName="flex-1 justify-center"
        />
      </DialogContent>
    </Dialog>
  );
}
