"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useMotionValueEvent, useScroll } from "motion/react";

const MobileMenuSheet = dynamic(
  () => import("@/components/mobile-menu-sheet").then((module) => module.MobileMenuSheet),
  { ssr: false },
);

const SCROLLED_AFTER_PX = 40;

/** The pill itself. Once the page has scrolled it draws in a little and turns more solid. */
export function NavPill({ children }: { children: React.ReactNode }) {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setScrolled(scrollY.get() > SCROLLED_AFTER_PX);
  }, [scrollY]);
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > SCROLLED_AFTER_PX));

  return (
    <div
      data-scrolled={scrolled ? "" : undefined}
      className="pointer-events-auto mx-auto flex h-15 max-w-[77rem] items-center justify-between gap-3 rounded-full nav-pill pr-2 pl-4 sm:pl-5 lg:h-16 lg:pl-6 lg:data-scrolled:max-w-[70rem]"
    >
      {children}
    </div>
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
      <button
        ref={triggerRef}
        type="button"
        className="grid size-11 press place-content-center gap-1.75 rounded-full transition-[background-color,scale] duration-300 hover:bg-white/10 lg:hidden"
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
        <span aria-hidden className="block h-[1.5px] w-5 rounded-full bg-current" />
        <span aria-hidden className="block h-[1.5px] w-5 rounded-full bg-current" />
      </button>
      {ready && <MobileMenuSheet open={open} onOpenChange={setOpen} trigger={triggerRef} />}
    </>
  );
}
