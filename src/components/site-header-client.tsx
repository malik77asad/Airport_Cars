"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useMotionValueEvent, useScroll } from "motion/react";
import { Menu } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const MobileMenuSheet = dynamic(
  () => import("@/components/mobile-menu-sheet").then((module) => module.MobileMenuSheet),
  { ssr: false },
);

const SOLID_AFTER_PX = 40;

/*
 * On the home page the header floats transparently over the hero photo, with light text, and
 * turns to frosted white glass once the page has scrolled a little; every other page starts as
 * glass.
 */
export function HeaderShell({ children }: { children: React.ReactNode }) {
  const overHero = usePathname() === "/";
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setScrolled(scrollY.get() > SOLID_AFTER_PX);
  }, [scrollY]);
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > SOLID_AFTER_PX));

  const solid = !overHero || scrolled;

  return (
    <header
      data-solid={solid ? "" : undefined}
      className={cn(
        "sticky top-0 z-40 h-(--header-height) border-b border-transparent transition-[background-color,border-color,box-shadow] duration-500 ease-out-quart data-solid:border-border data-solid:glass data-solid:shadow-soft motion-reduce:transition-none",
        !solid && "on-dark",
      )}
    >
      {children}
    </header>
  );
}

/*
 * The menu button is in the first download; the sheet's code loads when the button is first
 * touched or focused, which is just ahead of the tap that opens it, so page load stays light.
 */
export function MobileMenu() {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const load = () => setReady(true);

  return (
    <>
      <Button
        ref={triggerRef}
        variant="ghost"
        size="icon"
        className="-mr-2 lg:hidden"
        aria-label="Open menu"
        aria-haspopup="dialog"
        aria-expanded={open}
        onPointerDown={load}
        onFocus={load}
        onClick={() => {
          load();
          setOpen(true);
        }}
      >
        <Menu aria-hidden className="size-6" />
      </Button>
      {ready && <MobileMenuSheet open={open} onOpenChange={setOpen} trigger={triggerRef} />}
    </>
  );
}
