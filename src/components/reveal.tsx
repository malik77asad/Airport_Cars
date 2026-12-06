"use client";

import { m, type Variants } from "motion/react";

import { cn } from "@/lib/utils";

/*
 * Scroll and entrance reveals. Each animates opacity and a short upward translate only, runs once,
 * and carries data-reveal so reduced motion (see globals.css) shows the final state immediately.
 */

export const EASE_OUT = [0.25, 1, 0.5, 1] as const;
const DURATION = 0.4;
const STAGGER = 0.06;
const VIEWPORT = { once: true, margin: "0px 0px -12% 0px" } as const;

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: DURATION, ease: EASE_OUT } },
};

const staggerChildren: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: STAGGER } },
};

type RevealProps = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  /** Play on page load instead of when scrolled into view. */
  onLoad?: boolean;
  /**
   * Rise without fading. For content that may be the page's Largest Contentful Paint: it then
   * paints with the first frame instead of waiting for the script.
   */
  fade?: boolean;
};

export function Reveal({
  children,
  className,
  delay = 0,
  onLoad = false,
  fade = true,
}: RevealProps) {
  const shown = { opacity: 1, y: 0, transition: { duration: DURATION, ease: EASE_OUT, delay } };

  return (
    <m.div
      data-reveal
      className={className}
      initial={{ opacity: fade ? 0 : 1, y: 16 }}
      {...(onLoad ? { animate: shown } : { whileInView: shown, viewport: VIEWPORT })}
    >
      {children}
    </m.div>
  );
}

type RevealListProps = {
  children: React.ReactNode;
  className?: string;
  ordered?: boolean;
};

/** A list whose RevealItem children fade up one after another when the list scrolls into view. */
export function RevealList({ children, className, ordered = false }: RevealListProps) {
  const props = {
    className,
    variants: staggerChildren,
    initial: "hidden",
    whileInView: "visible",
    viewport: VIEWPORT,
  } as const;

  return ordered ? <m.ol {...props}>{children}</m.ol> : <m.ul {...props}>{children}</m.ul>;
}

export function RevealItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <m.li data-reveal className={className} variants={fadeUp}>
      {children}
    </m.li>
  );
}

type MaskLineProps = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
};

/**
 * One line of a headline, sliding up from behind a mask on page load. This is plain CSS, not the
 * motion script: the headline is the first thing on the page and may be its Largest Contentful
 * Paint, so it starts moving as soon as the page paints instead of after the script has loaded.
 */
export function MaskLine({ children, className, delay = 0 }: MaskLineProps) {
  return (
    <span className="-mb-[0.12em] block overflow-hidden pb-[0.12em]">
      <span className={cn("block mask-up", className)} style={{ animationDelay: `${delay}s` }}>
        {children}
      </span>
    </span>
  );
}
