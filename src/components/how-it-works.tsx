import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { steps } from "@/config/content";

export function HowItWorks() {
  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="bg-brand-navy py-16 text-white sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2
          id="how-it-works-heading"
          className="max-w-xl text-4xl leading-tight tracking-[-0.015em] sm:text-5xl"
        >
          How booking works
        </h2>

        <ol className="mt-12 grid gap-10 sm:mt-16 lg:grid-cols-3 lg:gap-12">
          {steps.map(({ title, description }, index) => (
            <li key={title} className="border-t border-white/15 pt-6">
              <span aria-hidden className="block font-heading text-6xl leading-none text-white/90">
                {index + 1}
              </span>
              <h3 className="mt-6 text-xl">{title}</h3>
              <p className="mt-2 max-w-sm leading-relaxed text-white/70">{description}</p>
            </li>
          ))}
        </ol>

        <Button asChild variant="accent" size="lg" className="mt-12">
          <Link href="/#booking">
            Get a price
            <ArrowRight aria-hidden />
          </Link>
        </Button>
      </div>
    </section>
  );
}
