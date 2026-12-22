import Image from "next/image";
import Link from "next/link";

import { Reveal } from "@/components/reveal";
import { siteConfig } from "@/config/site";
import { toJsonLd } from "@/lib/utils";

export type Breadcrumb = {
  name: string;
  path: string;
};

type PageHeroProps = {
  /** From Home to the current page; the last crumb is the page itself. */
  breadcrumbs: readonly Breadcrumb[];
  title: string;
  lead: string;
  /** Extra content under the lead, such as a key facts strip. */
  children?: React.ReactNode;
};

/** The dark sky that opens every inner page, with its breadcrumb trail and JSON-LD. */
export function PageHero({ breadcrumbs, title, lead, children }: PageHeroProps) {
  return (
    <section
      aria-labelledby="page-heading"
      className="relative isolate overflow-hidden bg-night on-dark"
    >
      <Image
        src="/images/sky-band.webp"
        alt=""
        fill
        priority
        quality={90}
        sizes="100vw"
        className="-z-20 object-cover object-[60%_35%]"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgb(17_16_15/0.86),rgb(17_16_15/0.62)_55%,rgb(17_16_15/0.25))]"
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: toJsonLd({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: breadcrumbs.map((crumb, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: crumb.name,
              item: `${siteConfig.siteUrl}${crumb.path}`,
            })),
          }),
        }}
      />
      <div className="container-page pt-[calc(var(--header-height)+2rem)] pb-16 lg:pt-[calc(var(--header-height)+4.5rem)] lg:pb-28">
        <Reveal onLoad>
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-x-2.5 text-sm font-medium text-foreground/75">
              {breadcrumbs.map((crumb, index) => {
                const current = index === breadcrumbs.length - 1;
                return (
                  <li key={crumb.path} className="flex items-center gap-2.5">
                    {current ? (
                      <span aria-current="page" className="text-foreground">
                        {crumb.name}
                      </span>
                    ) : (
                      <>
                        <Link
                          href={crumb.path}
                          className="inline-flex min-h-12 items-center transition-colors duration-300 hover:text-foreground"
                        >
                          <span className="link-underline">{crumb.name}</span>
                        </Link>
                        <span aria-hidden className="h-px w-4 bg-accent" />
                      </>
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>
        </Reveal>
        <h1 id="page-heading" className="mt-3 max-w-[15em] type-display lg:mt-5">
          {title}
        </h1>
        <p className="mt-6 max-w-2xl type-lead text-foreground/85">{lead}</p>
        {children}
      </div>
    </section>
  );
}
