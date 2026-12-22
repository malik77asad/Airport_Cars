import Image from "next/image";
import Link from "next/link";

import { CtaPair } from "@/components/cta-buttons";
import { Reveal } from "@/components/reveal";
import { Button, ButtonArrow } from "@/components/ui/button";
import { contactLinks, siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

type FinalCtaProps = {
  id?: string;
  title?: string;
  lead?: React.ReactNode;
  /** Defaults to the general quote request. */
  whatsappUrl?: string;
  /** The large phone number above the buttons. */
  showPhoneNumber?: boolean;
  className?: string;
};

/**
 * The closing call to action shared by every marketing page: the same evening sky as the opening
 * scene, edge to edge, running straight into the footer.
 */
export function FinalCta({
  id,
  title = "Book online, or talk to us.",
  lead,
  whatsappUrl,
  showPhoneNumber = true,
  className,
}: FinalCtaProps) {
  const { phone } = siteConfig.contact;

  return (
    <section
      id={id}
      aria-labelledby="final-cta-heading"
      // data-fab-zone: the floating buttons stand aside while this panel is under them.
      data-fab-zone
      className={cn(
        "relative isolate overflow-hidden bg-night pt-24 pb-28 on-dark lg:pt-40 lg:pb-44",
        className,
      )}
    >
      <Image
        src="/images/aircraft-away.webp"
        alt=""
        fill
        quality={90}
        // Below lg the panel is much taller than the picture, so more of it is fetched than shown.
        sizes="(min-width: 1024px) 100vw, 1200px"
        className="-z-20 object-cover object-[18%_50%] lg:object-[78%_50%]"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgb(17_16_15/0.55),rgb(17_16_15/0.72)_60%,var(--brand-night))] lg:bg-[linear-gradient(to_bottom,transparent_70%,var(--brand-night)),linear-gradient(to_right,rgb(17_16_15/0.88),rgb(17_16_15/0.45)_55%,transparent)]"
      />
      <Reveal className="container-page">
        <h2 id="final-cta-heading" className="max-w-[13em] type-h2">
          {title}
        </h2>
        {lead && <p className="mt-5 max-w-lg type-lead text-foreground/85">{lead}</p>}
        {showPhoneNumber && (
          <a
            href={contactLinks.phone}
            className="mt-7 inline-flex min-h-12 items-center font-heading type-phone whitespace-nowrap text-accent"
          >
            <span className="sr-only">Call </span>
            <span className="link-underline">{phone.display}</span>
          </a>
        )}
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/#booking">
              Book a taxi
              <ButtonArrow />
            </Link>
          </Button>
          <CtaPair whatsappUrl={whatsappUrl} />
        </div>
        <p className="mt-7 max-w-md text-sm leading-relaxed text-foreground/75">
          You see your price before you book. Waiting time or a change of route can affect the final
          fare.
        </p>
      </Reveal>
    </section>
  );
}
