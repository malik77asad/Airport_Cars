import { CtaPair } from "@/components/cta-buttons";
import { Reveal } from "@/components/reveal";
import { contactLinks, siteConfig } from "@/config/site";

type FinalCtaProps = {
  title?: string;
  lead?: React.ReactNode;
  /** Defaults to the general quote request. */
  whatsappUrl?: string;
};

/** The closing call to action shared by every marketing page. */
export function FinalCta({
  title = "Send us your journey. We reply with the fare.",
  lead,
  whatsappUrl,
}: FinalCtaProps) {
  const { phone } = siteConfig.contact;

  return (
    <section aria-labelledby="final-cta-heading" className="section-y">
      <Reveal className="container-page">
        <div className="sm:rounded-lg sm:border sm:bg-card sm:p-12 lg:p-24">
          <h2 id="final-cta-heading" className="max-w-4xl type-h2">
            {title}
          </h2>
          {lead && <p className="mt-8 max-w-2xl type-lead text-foreground/85">{lead}</p>}
          <a
            href={contactLinks.phone}
            className="mt-12 inline-flex min-h-12 items-center font-heading type-display tabular-nums lg:mt-16"
          >
            <span className="sr-only">Call </span>
            <span className="link-underline">{phone.display}</span>
          </a>
          <CtaPair whatsappUrl={whatsappUrl} className="mt-12 lg:mt-16" />
          <p className="mt-8 text-sm text-muted-foreground">
            Open 24 hours. Your fixed fare is confirmed before you book.
          </p>
        </div>
      </Reveal>
    </section>
  );
}
