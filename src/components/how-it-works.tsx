import Link from "next/link";

import { DrawLine } from "@/components/draw-line";
import { Reveal, RevealItem, RevealList } from "@/components/reveal";
import { Button, ButtonArrow } from "@/components/ui/button";
import { steps } from "@/config/content";

export function HowItWorks() {
  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="relative isolate overflow-hidden bg-night section-y on-dark"
    >
      {/* The page's one dark band between the white sections, with a soft blue glow. */}
      <div
        aria-hidden
        className="absolute -top-1/3 -right-1/3 -z-10 size-[44rem] max-w-none rounded-full bg-[radial-gradient(closest-side,rgb(31_94_255/0.4),transparent)]"
      />
      <div className="container-page">
        <Reveal className="grid-page gap-y-5 lg:items-end">
          <div className="col-span-12 lg:col-span-7">
            <p className="badge">How it works</p>
            <h2 id="how-it-works-heading" className="mt-4 type-h2">
              Three steps and you’re on your way.
            </h2>
          </div>
          <div className="col-span-12 lg:col-span-4 lg:col-start-9 lg:justify-self-end">
            <Button asChild>
              <Link href="/#booking">
                Get a quote
                <ButtonArrow />
              </Link>
            </Button>
          </div>
        </Reveal>

        <div className="relative mt-head">
          <DrawLine axis="x" className="absolute inset-x-[16%] top-7 hidden h-px md:block" />
          <DrawLine axis="y" className="absolute inset-y-2 left-5 w-px md:hidden" />

          {/* Phones: a compact vertical timeline. From md: three columns. */}
          <RevealList ordered className="relative grid gap-6 md:grid-cols-3 md:gap-grid">
            {steps.map(({ title, description }, index) => (
              <RevealItem
                key={title}
                className="grid grid-cols-[2.5rem_minmax(0,1fr)] content-start gap-x-4 md:grid-cols-1 md:justify-items-center md:text-center"
              >
                <span
                  aria-hidden
                  className="relative grid size-10 place-items-center rounded-full bg-primary font-heading text-base font-extrabold text-primary-foreground shadow-[0_0_0_4px_var(--brand-night),0_0_24px_rgb(31_94_255/0.6)] md:size-14 md:text-xl md:shadow-[0_0_0_8px_var(--brand-night),0_0_32px_rgb(31_94_255/0.6)]"
                >
                  {index + 1}
                </span>
                <div className="pt-1.5 md:mt-6 md:pt-0">
                  <h3 className="font-heading text-lg leading-snug font-extrabold md:type-h3">
                    {title}
                  </h3>
                  <p className="mt-1 max-w-xs text-muted-foreground md:mt-3">{description}</p>
                </div>
              </RevealItem>
            ))}
          </RevealList>
        </div>
      </div>
    </section>
  );
}
