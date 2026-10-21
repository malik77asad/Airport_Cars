"use client";

import { m } from "motion/react";

import { EASE_OUT } from "@/components/reveal";
import { cn } from "@/lib/utils";

type DrawLineProps = {
  axis: "x" | "y";
  className?: string;
};

/** A hairline that draws itself once when it scrolls into view; reduced motion shows it whole. */
export function DrawLine({ axis, className }: DrawLineProps) {
  return (
    <span aria-hidden className={cn("block bg-border", className)}>
      <m.span
        data-reveal
        initial={axis === "x" ? { scaleX: 0 } : { scaleY: 0 }}
        whileInView={axis === "x" ? { scaleX: 1 } : { scaleY: 1 }}
        viewport={{ once: true, margin: "0px 0px -20% 0px" }}
        transition={{ duration: 0.45, ease: EASE_OUT }}
        className={cn("block size-full bg-accent/50", axis === "x" ? "origin-left" : "origin-top")}
      />
    </span>
  );
}
