import { PhoneMark, WhatsAppMark } from "@/components/cta-buttons";
import { FloatingContactShell } from "@/components/floating-contact-shell";
import { contactLinks, siteConfig } from "@/config/site";
import { buildGeneralWhatsAppUrl } from "@/lib/booking-search";
import { cn } from "@/lib/utils";

/*
 * Two round contact buttons stacked on the right edge of every page below lg: WhatsApp at the
 * bottom, closest to the thumb, and Call just above it. From lg the floating navbar carries
 * Call now and WhatsApp, so these are hidden there. FloatingContactShell moves them aside while the booking
 * card, the final call to action, the footer or the mobile menu is on screen. Pure CSS: they
 * scale in shortly after load, a ripple pulses out three times, and on pointer devices each one
 * widens to the left into a pill that shows its label on hover or keyboard focus. Reduced motion
 * shows them at rest straight away (see globals.css).
 *
 * Same treatment as every other Call and WhatsApp button (see cta-buttons): the mark straight on
 * a plain surface, phone in the accent and WhatsApp in its accessible green. Here the surface is
 * an ivory disc with a soft shadow, so they read over any section they float above.
 */

const buttonClass =
  "group/fab pointer-events-auto flex flex-row-reverse items-center rounded-full bg-card text-foreground shadow-[0_10px_28px_-6px_rgb(20_16_10/0.4)] ring-1 ring-foreground/10 fab-enter transition-[scale,box-shadow] duration-300 ease-out-quart select-none hover:scale-106 hover:shadow-[0_14px_34px_-6px_rgb(20_16_10/0.48)] active:scale-96 active:duration-100 motion-reduce:transition-none";

const circleClass = "relative grid size-14 shrink-0 place-items-center rounded-full fab-ripple";

/* Collapsed to nothing on touch screens; slides open on hover or focus where a pointer exists. */
const labelClass =
  "max-w-0 overflow-hidden text-base font-semibold whitespace-nowrap opacity-0 transition-[max-width,opacity,padding] duration-400 ease-out-quart motion-reduce:transition-none can-hover:group-hover/fab:max-w-40 can-hover:group-hover/fab:pl-6 can-hover:group-hover/fab:opacity-100 can-hover:group-focus-visible/fab:max-w-40 can-hover:group-focus-visible/fab:pl-6 can-hover:group-focus-visible/fab:opacity-100";

export function FloatingContact() {
  const { phone } = siteConfig.contact;

  return (
    <FloatingContactShell className="pointer-events-none fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-30 flex flex-col items-end gap-3 lg:hidden">
      <a
        href={contactLinks.phone}
        className={cn(
          buttonClass,
          "[--fab-color:var(--accent)] [--fab-delay:700ms] [--ripple-delay:1400ms]",
        )}
      >
        <span className={circleClass}>
          <PhoneMark className="size-6" />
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
        className={cn(buttonClass, "[--fab-color:var(--whatsapp-mark)]")}
      >
        <span className={circleClass}>
          <WhatsAppMark className="size-7" />
        </span>
        <span className={labelClass}>
          <span className="sr-only">Message {siteConfig.name} on </span>
          WhatsApp
        </span>
      </a>
    </FloatingContactShell>
  );
}
