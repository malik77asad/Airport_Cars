"use client";

import { useEffect, useState } from "react";
import { ReceiptText } from "lucide-react";

const BOOKING_ID = "booking";

/*
 * A small "Get a price" pill on the bottom left of phones, opposite the floating contact buttons.
 * It shows only while the booking card is off screen and the footer is not in view, and takes the
 * visitor back to the card with its first field focused. Hidden from lg, where the card and the
 * header buttons are always close at hand.
 */
export function GetPricePill() {
  const [cardInView, setCardInView] = useState(true);
  const [footerInView, setFooterInView] = useState(false);

  useEffect(() => {
    const card = document.getElementById(BOOKING_ID);
    const footer = document.querySelector("footer");
    if (!card || !footer) return;

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === card) setCardInView(entry.isIntersecting);
        else setFooterInView(entry.isIntersecting);
      }
    });
    observer.observe(card);
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  function goToCard() {
    const card = document.getElementById(BOOKING_ID);
    if (!card) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    card.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    card.querySelector<HTMLElement>("form input, form select")?.focus({ preventScroll: true });
  }

  const shown = !cardInView && !footerInView;

  return (
    <button
      type="button"
      aria-label="Get a price"
      inert={!shown}
      data-shown={shown ? "" : undefined}
      onClick={goToCard}
      className="pointer-events-none fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] left-4 z-30 inline-flex h-12 translate-y-3 press items-center gap-2 rounded-full bg-primary pr-5 pl-4 text-sm font-bold text-primary-foreground opacity-0 shadow-[0_8px_24px_-6px_rgb(31_94_255/0.6)] transition-[opacity,translate,scale,background-color] duration-300 ease-out-quart select-none active:bg-primary-hover data-shown:pointer-events-auto data-shown:translate-y-0 data-shown:opacity-100 motion-reduce:translate-y-0 motion-reduce:transition-none lg:hidden"
    >
      <ReceiptText aria-hidden className="size-4" />
      Get a price
    </button>
  );
}
