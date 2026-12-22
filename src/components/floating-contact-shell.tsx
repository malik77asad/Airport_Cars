"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

const CARD_ID = "booking";
const VISIBLE_RATIO = 0.15;
/* The strip at the bottom of the screen where the floating controls sit, with some room. */
const ZONE_STRIP_PX = 160;

/**
 * True while any [data-fab-zone] element (the final call-to-action panel, the footer) reaches into
 * the strip at the bottom of the screen where the floating controls sit. Those blocks end the page
 * and carry their own Call and WhatsApp buttons, so the floating ones stand aside rather than sit
 * on their text.
 */
export function useFabZone() {
  const pathname = usePathname();
  const [inZone, setInZone] = useState(false);

  useEffect(() => {
    const zones = [...document.querySelectorAll<HTMLElement>("[data-fab-zone]")];
    if (zones.length === 0) {
      setInZone(false);
      return;
    }
    let frame = 0;
    const check = () => {
      frame = 0;
      const stripTop = window.innerHeight - ZONE_STRIP_PX;
      setInZone(
        zones.some((zone) => {
          const box = zone.getBoundingClientRect();
          return box.top < window.innerHeight && box.bottom > stripTop;
        }),
      );
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, [pathname]);

  return inZone;
}

/*
 * Holds the floating contact buttons and moves them out of the way: while at least 15% of the
 * booking card (or of anything marked data-fab-avoid, such as the phone hero's button) is on
 * screen, and while the final call-to-action or the footer is under them (useFabZone), they fade
 * and drop slightly, and come back once it has gone. They are also hidden while the mobile menu
 * sheet is open. While hidden they are invisible, inert and hidden from screen readers. Reduced
 * motion just toggles.
 *
 * The hidden state stays inside the screen on purpose: these are position: fixed, so anything
 * moved past the right edge is not clipped by the page and makes phones zoom the whole page out.
 */
export function FloatingContactShell({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const pathname = usePathname();
  const [overCard, setOverCard] = useState(false);
  const inZone = useFabZone();

  useEffect(() => {
    const targets = [
      document.getElementById(CARD_ID),
      ...document.querySelectorAll<HTMLElement>("[data-fab-avoid]"),
    ].filter((target): target is HTMLElement => target !== null);
    if (targets.length === 0) {
      setOverCard(false);
      return;
    }
    const onScreen = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.intersectionRatio >= VISIBLE_RATIO) onScreen.add(entry.target);
          else onScreen.delete(entry.target);
        }
        setOverCard(onScreen.size > 0);
      },
      { threshold: [0, VISIBLE_RATIO] },
    );
    for (const target of targets) observer.observe(target);
    return () => observer.disconnect();
  }, [pathname]);

  const hidden = overCard || inZone;

  return (
    <aside
      aria-label="Quick contact"
      aria-hidden={hidden || undefined}
      inert={hidden}
      data-hidden={hidden ? "" : undefined}
      className={cn(
        "transition-[opacity,translate,visibility] duration-200 ease-out-quart data-hidden:invisible data-hidden:translate-y-2 data-hidden:opacity-0 motion-reduce:transition-none motion-reduce:data-hidden:translate-y-0 [body:has([data-slot=dialog-content][data-state=open])_&]:invisible",
        className,
      )}
    >
      {children}
    </aside>
  );
}
