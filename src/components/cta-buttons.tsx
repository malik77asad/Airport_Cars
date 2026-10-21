import { Phone } from "lucide-react";

import { contactLinks, siteConfig } from "@/config/site";
import { buildGeneralWhatsAppUrl } from "@/lib/booking-search";
import { cn } from "@/lib/utils";

/*
 * Sizes: sm (44px) for the desktop header, md (48px) for every pair of buttons in the page
 * content and the mobile menu, lg (56px) only for the booking form's full-width submit.
 */
type ButtonSize = "sm" | "md";
type CtaSize = ButtonSize | "lg";
type CtaTone = "call" | "whatsapp";

const sizeClass: Record<CtaSize, string> = {
  sm: "h-11 gap-2 pr-5 pl-2 text-sm",
  md: "h-12 gap-2.5 pr-5 pl-2.5 text-[0.9375rem]",
  lg: "h-14 gap-3 pr-7 pl-2 text-base",
};

const chipSizeClass: Record<CtaSize, string> = {
  sm: "size-7 [&_svg]:size-4",
  md: "size-7 [&_svg]:size-4",
  lg: "size-10 [&_svg]:size-5",
};

const toneClass: Record<CtaTone, string> = {
  // Both lift a little on hover; the call button, the primary action, gets the blue glow.
  call: "bg-primary text-primary-foreground shadow-[0_8px_20px_-10px_var(--brand-blue)] hover:bg-primary-hover active:bg-primary-hover can-hover:hover:shadow-[0_16px_32px_-12px_var(--brand-blue)]",
  whatsapp:
    "bg-whatsapp text-whatsapp-foreground shadow-[0_8px_20px_-12px_rgb(37_211_102/0.9)] hover:bg-[color-mix(in_oklab,var(--whatsapp),black_8%)] active:bg-[color-mix(in_oklab,var(--whatsapp),black_8%)] can-hover:hover:shadow-[0_16px_32px_-14px_rgb(37_211_102/0.9)]",
};

const chipToneClass: Record<CtaTone, string> = {
  call: "bg-primary-foreground/15",
  whatsapp: "bg-whatsapp-foreground/10",
};

/** Shared look of every call and WhatsApp button; also used for the booking form's submit. */
export function ctaClassName(tone: CtaTone, size: CtaSize) {
  return cn(
    "group/cta press inline-flex shrink-0 items-center rounded-full font-semibold whitespace-nowrap transition-[background-color,box-shadow,translate,scale] duration-300 ease-out-quart select-none active:translate-y-0 active:duration-100 can-hover:hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:can-hover:hover:translate-y-0",
    sizeClass[size],
    toneClass[tone],
  );
}

/** The round chip that holds the icon on labelled buttons; it nudges right on hover. */
export function CtaChip({
  tone,
  size,
  children,
}: {
  tone: CtaTone;
  size: CtaSize;
  children: React.ReactNode;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center rounded-full transition-transform duration-300 ease-out-quart group-hover/cta:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover/cta:translate-x-0",
        chipSizeClass[size],
        chipToneClass[tone],
      )}
    >
      {children}
    </span>
  );
}

/** The official WhatsApp glyph, path data from the simple-icons package (v16.35.0). */
export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={cn("size-5", className)}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  );
}

type CtaButtonProps = {
  size?: ButtonSize;
  className?: string;
};

/*
 * Accessible names: each button keeps its visible text as the start of the name (WCAG 2.5.3, so
 * voice control users can say what they see) and adds the rest as screen-reader-only text:
 * "Call Now to reach Airport Cars on ...".
 */

export function CallButton({ size = "sm", className }: CtaButtonProps) {
  const { phone } = siteConfig.contact;

  return (
    <a href={contactLinks.phone} className={cn(ctaClassName("call", size), className)}>
      <CtaChip tone="call" size={size}>
        <Phone />
      </CtaChip>
      <span>
        Call Now
        <span className="sr-only">
          {" "}
          to reach {siteConfig.name} on {phone.display}
        </span>
      </span>
    </a>
  );
}

type WhatsAppButtonProps = CtaButtonProps & {
  /** Defaults to the general quote request. */
  href?: string;
  /** The visible label. */
  label?: string;
  /** Read after the visible label by screen readers, e.g. "to ask about the Saloon". */
  purpose?: string;
};

export function WhatsAppButton({
  size = "sm",
  className,
  href = buildGeneralWhatsAppUrl(),
  purpose = `to message ${siteConfig.name}`,
  label = "WhatsApp",
}: WhatsAppButtonProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(ctaClassName("whatsapp", size), className)}
    >
      <CtaChip tone="whatsapp" size={size}>
        <WhatsAppIcon />
      </CtaChip>
      <span>
        {label}
        <span className="sr-only"> {purpose}</span>
      </span>
    </a>
  );
}

type CtaPairProps = {
  size?: ButtonSize;
  /** Defaults to the general quote request. */
  whatsappUrl?: string;
  className?: string;
  /** Applied to both buttons, e.g. to make them fill a grid cell. */
  buttonClassName?: string;
};

/**
 * Call Now and WhatsApp side by side at their natural width, left-aligned. Two md buttons fit on
 * one row from about 340px; below that the second wraps under the first.
 */
export function CtaPair({ size = "md", whatsappUrl, className, buttonClassName }: CtaPairProps) {
  return (
    <div className={cn("flex flex-wrap gap-3", className)}>
      <CallButton size={size} className={buttonClassName} />
      <WhatsAppButton size={size} href={whatsappUrl} className={buttonClassName} />
    </div>
  );
}
