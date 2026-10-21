import Link from "next/link";

import { DrawLine } from "@/components/draw-line";
import { Reveal, RevealItem, RevealList } from "@/components/reveal";
import { Button, ButtonArrow } from "@/components/ui/button";
import { steps } from "@/config/content";

export function HowItWorks() {
  return (
    <section aria-labelledby="how-it-works-heading" className="section-y">
      <div className="container-page">
        <Reveal className="grid-page gap-y-8 lg:items-end">
          <div className="col-span-12 lg:col-span-7">
            <p className="eyebrow text-accent">How it works</p>
            <h2 id="how-it-works-heading" className="mt-6 type-h2">
              Three steps, then you are on your way.
            </h2>
          </div>
          <div className="col-span-12 lg:col-span-4 lg:col-start-9 lg:justify-self-end">
            <Button asChild size="lg">
              <Link href="/#booking">
                Get a quote
                <ButtonArrow />
              </Link>
            </Button>
          </div>
        </Reveal>

        <div className="relative mt-16 lg:mt-24">
          <DrawLine axis="x" className="absolute inset-x-[16%] top-7 hidden h-px md:block" />
          <DrawLine axis="y" className="absolute inset-y-0 left-7 w-px md:hidden" />

          <RevealList ordered className="relative grid gap-12 md:grid-cols-3 md:gap-8">
            {steps.map(({ title, description }, index) => (
              <RevealItem
                key={title}
                className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-6 md:grid-cols-1 md:justify-items-center md:text-center"
              >
                <span
                  aria-hidden
                  className="relative grid size-14 place-items-center rounded-full bg-primary font-heading text-xl font-bold text-primary-foreground shadow-lift ring-8 ring-background"
                >
                  {index + 1}
                </span>
                <div className="md:mt-8">
                  <h3 className="font-heading type-h3 font-bold">{title}</h3>
                  <p className="mt-3 max-w-xs text-muted-foreground">{description}</p>
                </div>
              </RevealItem>
            ))}
          </RevealList>
        </div>
      </div>
    </section>
  );
}
