import Link from "next/link";
import { Menu, Phone, X } from "lucide-react";

import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { contactLinks, siteConfig } from "@/config/site";

function MobileMenu() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
          <Menu aria-hidden className="size-6" />
        </Button>
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        aria-describedby={undefined}
        className="inset-0 flex h-dvh max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none bg-background p-0 ring-0 sm:max-w-none lg:hidden data-open:zoom-in-100 data-closed:zoom-out-100"
      >
        <DialogTitle className="sr-only">Menu</DialogTitle>
        <div className="flex h-(--header-height) shrink-0 items-center justify-between border-b bg-card px-4 sm:px-6">
          <DialogClose asChild>
            <Link href="/" aria-label={`${siteConfig.name} home`} className="rounded-md">
              <Logo className="text-xl sm:text-2xl" />
            </Link>
          </DialogClose>
          <DialogClose asChild>
            <Button variant="ghost" size="icon" aria-label="Close menu">
              <X aria-hidden className="size-6" />
            </Button>
          </DialogClose>
        </div>

        <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
          <ul className="grid gap-1">
            {siteConfig.nav.map((item) => (
              <li key={item.href}>
                <DialogClose asChild>
                  <Link
                    href={item.href}
                    className="flex min-h-14 items-center border-b px-1 text-2xl font-semibold transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                  >
                    {item.label}
                  </Link>
                </DialogClose>
              </li>
            ))}
          </ul>
        </nav>

        <div className="grid shrink-0 gap-3 border-t bg-card px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:grid-cols-2 sm:px-6">
          <Button asChild variant="outline" size="lg">
            <a href={contactLinks.phone}>
              <Phone aria-hidden />
              Call {siteConfig.contact.phone.display}
            </a>
          </Button>
          <DialogClose asChild>
            <Button asChild variant="accent" size="lg">
              <Link href="/#booking">Book Now</Link>
            </Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function SiteHeader() {
  return (
    <header className="pointer-events-none sticky top-0 z-40 h-(--header-height)">
      <div className="site-header-bar pointer-events-auto h-(--header-height) border-b bg-card">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" aria-label={`${siteConfig.name} home`} className="rounded-md">
            <Logo className="text-xl sm:text-2xl" />
          </Link>

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {siteConfig.nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex h-11 items-center rounded-md px-3.5 text-sm font-medium text-foreground/80 transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            <Button asChild variant="outline">
              <a href={contactLinks.phone} aria-label={`Call ${siteConfig.contact.phone.display}`}>
                <Phone aria-hidden />
                Call
              </a>
            </Button>
            <Button asChild variant="accent">
              <Link href="/#booking">Book Now</Link>
            </Button>
          </div>

          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
