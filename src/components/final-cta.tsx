import { CtaPair } from "@/components/cta-buttons";
import { Reveal } from "@/components/reveal";
import { contactLinks, siteConfig } from "@/config/site";

type FinalCtaProps = {
  title?: string;
  lead?: React.ReactNode;
  /** Defaults to the general quote request. */
  whatsappUrl?: string;
};

/** The closing call to action shared by every marketing page: an ink panel with a blue glow. */
export function FinalCta({
  title = "Send us your journey. We reply with the fare.",
  lead,
  whatsappUrl,
}: FinalCtaProps) {
  const { phone } = siteConfig.contact;

  return (
    <section aria-labelledby="final-cta-heading" className="py-12 lg:py-24">
      <Reveal className="container-page max-sm:px-0">
        <div className="relative isolate overflow-hidden bg-night px-gutter py-20 on-dark sm:rounded-lg sm:px-12 lg:p-24">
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
          {lead && <p className="mt-8 max-w-2xl type-lead text-foreground/85">{lead}</p>}
          <a
            href={contactLinks.phone}
            className="mt-12 inline-flex min-h-12 items-center font-heading type-display font-bold tabular-nums lg:mt-16"
          >
            <span className="sr-only">Call </span>
            <span className="link-underline">{phone.display}</span>
          </a>
          <CtaPair whatsappUrl={whatsappUrl} className="mt-12 lg:mt-16" />
          <p className="mt-8 text-sm text-muted-foreground">
            Open 24 hours. Your fare is quoted before you book.
          </p>
        </div>
      </Reveal>
    </section>
  );
}
