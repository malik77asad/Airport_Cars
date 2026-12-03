"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

const CARD_ID = "booking";
const VISIBLE_RATIO = 0.15;

/*
 * Holds the floating contact buttons and moves them out of the way: while at least 15% of the
 * booking card (or of anything marked data-fab-avoid, such as the phone hero's button) is on
 * screen they slide out to the right and fade, so they never cover it, and come back once it has
 * gone. They are also hidden while the mobile menu sheet is open. While
 * hidden they are invisible, inert and hidden from screen readers. Reduced motion just toggles.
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

  return (
    <div
      aria-hidden={overCard || undefined}
      inert={overCard}
      data-hidden={overCard ? "" : undefined}
      className={cn(
        "transition-[opacity,translate,visibility] duration-200 ease-out-quart data-hidden:invisible data-hidden:translate-x-[calc(100%+1rem)] data-hidden:opacity-0 motion-reduce:transition-none [body:has([data-slot=dialog-content][data-state=open])_&]:invisible",
        className,
      )}
    >
      {children}
    </div>
  );
}
