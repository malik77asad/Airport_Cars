import Link from "next/link";

import { DrawLine } from "@/components/draw-line";
import { RevealItem, RevealList } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { Button, ButtonArrow } from "@/components/ui/button";
import { steps } from "@/config/content";

/** The page's dark interval: three large numerals on one line that draws itself across. */
export function HowItWorks() {
  return (
    <section aria-labelledby="how-it-works-heading" className="bg-night section-y on-dark">
      <div className="container-page">
        <SectionHeading id="how-it-works-heading" title="Three steps and you’re on your way.">
          <Button asChild size="lg" className="lg:float-right">
            <Link href="/#booking">
              See prices
              <ButtonArrow />
            </Link>
          </Button>
        </SectionHeading>

        <div className="relative mt-head">
          {/* Phones: down the left edge. From md: across, just under the numerals. */}
          <DrawLine axis="y" className="absolute inset-y-3 left-0 w-px md:hidden" />
          <DrawLine axis="x" className="absolute inset-x-0 top-30 hidden h-px md:block" />
          <RevealList ordered className="relative grid gap-11 md:grid-cols-3 md:gap-10 lg:gap-16">
            {steps.map(({ title, description }, index) => (
              <RevealItem key={title} className="relative pl-7 md:pl-0">
                <span
                  aria-hidden
                  className="absolute top-5 -left-[4.5px] size-2.5 rounded-full bg-accent md:top-[7.2rem] md:left-0"
                />
                <span
                  aria-hidden
                  className="block font-heading text-[3.25rem] leading-none text-accent md:h-30 md:text-[5.5rem]"
                >
                  {index + 1}
                </span>
                <h3 className="mt-4 font-heading text-2xl leading-snug font-normal md:mt-9 lg:text-[1.75rem]">
                  {title}
                </h3>
                <p className="mt-2.5 max-w-sm text-muted-foreground">{description}</p>
              </RevealItem>
            ))}
          </RevealList>
        </div>
      </div>
    </section>
  );
}
