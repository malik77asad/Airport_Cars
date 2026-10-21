"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Phone } from "lucide-react";

import { WhatsAppIcon } from "@/components/cta-buttons";
import { contactLinks, siteConfig } from "@/config/site";
import { buildGeneralWhatsAppUrl } from "@/lib/booking-search";
import { cn } from "@/lib/utils";

/*
 * Two round contact buttons stacked on the right edge of every page below lg: WhatsApp at the
 * bottom, closest to the thumb, and Call just above it. From lg the sticky header carries Call Now
 * and WhatsApp, so these are hidden there. On the home page they also step aside while the booking
 * card is on screen: the card has its own WhatsApp and call actions, and the buttons would
 * otherwise sit on top of its submit button. Pure CSS: they scale in shortly after load, a
 * ripple pulses out three times, and on pointer devices each one widens to the left into a pill
 * that shows its label on hover or keyboard focus. Reduced motion shows them at rest straight
 * away (see globals.css). The WhatsApp label is dark ink, since white text on WhatsApp green is
 * not AA; its glyph stays white.
 */

const buttonClass =
  "group/fab pointer-events-auto flex flex-row-reverse items-center rounded-full bg-(--fab-color) text-white shadow-[0_8px_24px_rgb(0_0_0/0.35)] ring-1 ring-white/30 fab-enter transition-[scale,box-shadow] duration-300 ease-out-quart select-none hover:scale-106 hover:shadow-[0_12px_32px_rgb(0_0_0/0.42)] active:scale-96 active:duration-100 motion-reduce:transition-none";

const circleClass =
  "relative grid size-14 shrink-0 place-items-center rounded-full fab-ripple [&_svg]:size-7";

/* Collapsed to nothing on touch screens; slides open on hover or focus where a pointer exists. */
const labelClass =
  "max-w-0 overflow-hidden text-base font-semibold whitespace-nowrap opacity-0 transition-[max-width,opacity,padding] duration-400 ease-out-quart motion-reduce:transition-none can-hover:group-hover/fab:max-w-40 can-hover:group-hover/fab:pl-6 can-hover:group-hover/fab:opacity-100 can-hover:group-focus-visible/fab:max-w-40 can-hover:group-focus-visible/fab:pl-6 can-hover:group-focus-visible/fab:opacity-100";

export function FloatingContact() {
  const { phone } = siteConfig.contact;
  const pathname = usePathname();
  // Starts hidden on the home page, where the booking card is on screen at load.
  const [cardInView, setCardInView] = useState(pathname === "/");

  useEffect(() => {
    const card = document.getElementById("booking");
    if (!card) {
      setCardInView(false);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setCardInView(entry.isIntersecting));
    observer.observe(card);
    return () => observer.disconnect();
  }, [pathname]);

  return (
    <div
      inert={cardInView}
      data-hidden={cardInView ? "" : undefined}
      className="pointer-events-none fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-30 flex flex-col items-end gap-3 transition-[opacity,translate] duration-300 ease-out-quart data-hidden:translate-y-4 data-hidden:opacity-0 motion-reduce:transition-none lg:hidden"
    >
      <a
        href={contactLinks.phone}
        className={cn(
          buttonClass,
          "[--fab-color:#2563eb] [--fab-delay:700ms] [--ripple-delay:1400ms] hover:[--fab-color:#1d4ed8]",
        )}
      >
        <span className={circleClass}>
          <Phone aria-hidden />
        </span>
        <span className={labelClass}>
          Call
          <span className="sr-only">
            {" "}
            {siteConfig.name} on {phone.display}
          </span>
          <span aria-hidden> Now</span>
        </span>
      </a>

      <a
        href={buildGeneralWhatsAppUrl()}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(buttonClass, "[--fab-color:#25d366]")}
      >
        <span className={circleClass}>
          <WhatsAppIcon />
        </span>
        <span className={cn(labelClass, "text-[#06210f]")}>
          <span className="sr-only">Message {siteConfig.name} on </span>
          WhatsApp
        </span>
      </a>
    </div>
  );
}
