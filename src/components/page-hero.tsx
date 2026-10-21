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

/** The compact hero that opens every inner page, with its breadcrumb trail and JSON-LD. */
export function PageHero({ breadcrumbs, title, lead, children }: PageHeroProps) {
  return (
    <section
      aria-labelledby="page-heading"
      className="relative isolate overflow-hidden border-b bg-subtle"
    >
      <div
        aria-hidden
        className="absolute -top-1/2 -right-1/4 -z-10 size-[48rem] max-w-none rounded-full bg-[radial-gradient(closest-side,rgb(31_94_255/0.14),transparent)]"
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
      <div className="container-page pt-16 pb-16 lg:pt-24 lg:pb-24">
        <Reveal onLoad>
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-x-2 eyebrow text-muted-foreground">
              {breadcrumbs.map((crumb, index) => {
                const current = index === breadcrumbs.length - 1;
                return (
                  <li key={crumb.path} className="flex items-center gap-2">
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
                        <span aria-hidden>/</span>
                      </>
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>
        </Reveal>
        <h1 id="page-heading" className="mt-6 max-w-4xl type-display font-bold">
          {title}
        </h1>
        <p className="mt-8 max-w-2xl type-lead text-foreground/85">{lead}</p>
        {children}
      </div>
    </section>
  );
}
