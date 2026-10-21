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
 * The closing call to action shared by every marketing page: an ink panel with a blue glow. On
 * phones it runs edge to edge and meets the footer, so no thin white band separates two dark blocks.
 */
export function FinalCta({
  title = "Send us your journey. We reply with the fare.",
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
        <div className="relative isolate overflow-hidden bg-night px-gutter py-10 on-dark sm:rounded-lg sm:p-12 lg:p-16">
          <div
            aria-hidden
            className="absolute -top-1/2 -right-1/4 -z-10 size-[48rem] max-w-none rounded-full bg-[radial-gradient(closest-side,rgb(31_94_255/0.55),transparent)]"
          />
          <div
            aria-hidden
            className="absolute -bottom-1/2 -left-1/4 -z-10 size-[36rem] max-w-none rounded-full bg-[radial-gradient(closest-side,rgb(126_166_255/0.2),transparent)]"
          />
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
          {/* From lg the sticky header carries the pair, so it is not repeated here. */}
          <CtaPair whatsappUrl={whatsappUrl} className="mt-6 lg:hidden" />
          <p className="mt-6 text-sm text-muted-foreground">Your fare is quoted before you book.</p>
        </div>
      </Reveal>
    </section>
  );
}
