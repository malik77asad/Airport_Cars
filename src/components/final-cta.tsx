import { MessageCircle, Phone } from "lucide-react";

import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { contactLinks, siteConfig } from "@/config/site";
import { buildGeneralWhatsAppUrl } from "@/lib/booking-search";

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
  whatsappUrl = buildGeneralWhatsAppUrl(),
}: FinalCtaProps) {
  const { phone } = siteConfig.contact;

  return (
    <section aria-labelledby="final-cta-heading" className="bg-brand-navy section-y on-dark">
      <Reveal className="container-page">
        <h2 id="final-cta-heading" className="max-w-4xl type-h2">
          {title}
        </h2>
        {lead && <p className="mt-8 max-w-2xl type-lead text-white/80">{lead}</p>}
        <a
          href={contactLinks.phone}
          className="mt-12 inline-flex min-h-12 items-center font-heading type-display tabular-nums lg:mt-16"
        >
          <span className="sr-only">Call </span>
          <span className="link-underline">{phone.display}</span>
        </a>
        <div className="mt-12 flex flex-col gap-4 sm:flex-row lg:mt-16">
          <Button asChild variant="accent" size="lg">
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              <MessageCircle aria-hidden />
              WhatsApp us
            </a>
          </Button>
          <Button asChild variant="outline-light" size="lg">
            <a href={contactLinks.phone}>
              <Phone aria-hidden />
              Call now
            </a>
          </Button>
        </div>
        <p className="mt-8 text-sm text-white/70">
          Open 24 hours. Your fixed fare is confirmed before you book.
        </p>
      </Reveal>
    </section>
  );
}
