import { CtaPair } from "@/components/cta-buttons";
import { Reveal } from "@/components/reveal";
import { contactLinks, siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

type FinalCtaProps = {
  title?: string;
  lead?: React.ReactNode;
  /** Defaults to the general quote request. */
  whatsappUrl?: string;
  /** The large phone number above the buttons. The home page leaves it out to stay short. */
  showPhoneNumber?: boolean;
  /** Matches the section's surround to the section above, so no stray band shows between them. */
  className?: string;
};

/**
 * The closing call to action shared by every marketing page: a flat ink panel. On
 * phones it runs edge to edge and meets the footer, so no thin white band separates two dark blocks.
 */
export function FinalCta({
  title = "Send us your journey. We reply with a price.",
  lead,
  whatsappUrl,
  showPhoneNumber = true,
  className,
}: FinalCtaProps) {
  const { phone } = siteConfig.contact;

  return (
    <section
      aria-labelledby="final-cta-heading"
      className={cn("pt-section sm:pb-section", className)}
    >
      <Reveal className="container-page max-sm:px-0">
        {/* data-fab-zone: the floating buttons stand aside while this panel is under them. */}
        <div
          data-fab-zone
          className="relative isolate overflow-hidden bg-night px-gutter py-10 on-dark sm:rounded-lg sm:p-12 lg:p-16"
        >
          <h2 id="final-cta-heading" className="max-w-4xl type-h2">
            {title}
          </h2>
          {lead && <p className="mt-5 max-w-2xl type-lead text-foreground/85">{lead}</p>}
          {showPhoneNumber && (
            <a
              href={contactLinks.phone}
              className="mt-6 inline-flex min-h-12 items-center font-heading type-phone font-bold whitespace-nowrap tabular-nums"
            >
              <span className="sr-only">Call </span>
              <span className="link-underline">{phone.display}</span>
            </a>
          )}
          <CtaPair whatsappUrl={whatsappUrl} className="mt-8" />
          <p className="mt-6 text-sm text-muted-foreground">
            You see your price before you book. Waiting time or a change of route can affect the
            final fare.
          </p>
        </div>
      </Reveal>
    </section>
  );
}
