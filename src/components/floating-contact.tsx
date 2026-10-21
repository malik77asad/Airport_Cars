import { Phone } from "lucide-react";

import { WhatsAppIcon } from "@/components/cta-buttons";
import { contactLinks, siteConfig } from "@/config/site";
import { buildGeneralWhatsAppUrl } from "@/lib/booking-search";
import { cn } from "@/lib/utils";

/*
 * Two round contact buttons pinned to the bottom corners of every page: Call on the left,
 * WhatsApp on the right. Pure CSS: they scale in shortly after load, a ripple pulses out three
 * times, and on pointer devices each one widens into a pill that shows its label on hover or
 * keyboard focus. Reduced motion shows them at rest straight away (see globals.css). The
 * WhatsApp label is dark ink, since white text on WhatsApp green is not AA; its glyph stays white.
 */

const buttonClass =
  "group/fab fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] z-30 flex items-center rounded-full bg-(--fab-color) text-white shadow-[0_8px_24px_rgb(0_0_0/0.35)] ring-1 ring-white/30 fab-enter transition-[scale,box-shadow] duration-300 ease-out-quart select-none hover:scale-106 hover:shadow-[0_12px_32px_rgb(0_0_0/0.42)] active:scale-96 active:duration-100 motion-reduce:transition-none lg:bottom-6";

const circleClass =
  "relative grid size-14 shrink-0 place-items-center rounded-full fab-ripple lg:size-15 [&_svg]:size-7";

/* Collapsed to nothing on touch screens; slides open on hover or focus where a pointer exists. */
const labelClass =
  "max-w-0 overflow-hidden text-base font-semibold whitespace-nowrap opacity-0 transition-[max-width,opacity,padding] duration-400 ease-out-quart motion-reduce:transition-none can-hover:group-hover/fab:max-w-40 can-hover:group-hover/fab:opacity-100 can-hover:group-focus-visible/fab:max-w-40 can-hover:group-focus-visible/fab:opacity-100";

export function FloatingContact() {
  const { phone } = siteConfig.contact;

  return (
    <>
      <a
        href={contactLinks.phone}
        className={cn(
          buttonClass,
          "left-4 [--fab-color:#2563eb] hover:[--fab-color:#1d4ed8] lg:left-6",
        )}
      >
        <span className={circleClass}>
          <Phone aria-hidden />
        </span>
        <span
          className={cn(
            labelClass,
            "can-hover:group-hover/fab:pr-6 can-hover:group-focus-visible/fab:pr-6",
          )}
        >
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
        className={cn(
          buttonClass,
          "right-4 flex-row-reverse [--fab-color:#25d366] [--fab-delay:700ms] [--ripple-delay:1400ms] lg:right-6",
        )}
      >
        <span className={circleClass}>
          <WhatsAppIcon />
        </span>
        <span
          className={cn(
            labelClass,
            "text-[#06210f] can-hover:group-hover/fab:pl-6 can-hover:group-focus-visible/fab:pl-6",
          )}
        >
          <span className="sr-only">Message {siteConfig.name} on </span>
          WhatsApp
        </span>
      </a>
    </>
  );
}
