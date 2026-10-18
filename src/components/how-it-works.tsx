import Link from "next/link";

import { DrawLine } from "@/components/draw-line";
import { Reveal, RevealItem, RevealList } from "@/components/reveal";
import { Button, ButtonArrow } from "@/components/ui/button";
import { steps } from "@/config/content";

export function HowItWorks() {
  return (
    <section aria-labelledby="how-it-works-heading" className="bg-brand-navy section-y on-dark">
      <div className="container-page">
        <Reveal className="grid-page gap-y-8 lg:items-end">
          <div className="col-span-12 lg:col-span-7">
            <p className="eyebrow text-white/70">How it works</p>
            <h2 id="how-it-works-heading" className="mt-6 type-h2">
              Three steps, then you are on your way.
            </h2>
          </div>
          <div className="col-span-12 lg:col-span-4 lg:col-start-9 lg:justify-self-end">
            <Button asChild variant="accent" size="lg">
              <Link href="/#booking">
                Get a price
                <ButtonArrow />
              </Link>
            </Button>
          </div>
        </Reveal>

        <div className="relative mt-16 lg:mt-24">
          <DrawLine axis="x" className="absolute inset-x-0 top-0 hidden h-px md:block" />
          <DrawLine axis="y" className="absolute inset-y-0 left-0 w-px md:hidden" />

          <RevealList ordered className="grid gap-16 pl-8 md:grid-cols-3 md:gap-8 md:pt-16 md:pl-0">
            {steps.map(({ title, description }, index) => (
              <RevealItem key={title} className="md:pr-8">
                <span aria-hidden className="block font-heading type-numeral text-white/90">
                  {index + 1}
                </span>
                <h3 className="mt-8 font-heading type-h3 font-normal">{title}</h3>
                <p className="mt-4 max-w-sm text-white/70">{description}</p>
              </RevealItem>
            ))}
          </RevealList>
        </div>
      </div>
    </section>
  );
}
