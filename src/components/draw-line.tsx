"use client";

import { useRef } from "react";
import { m, useScroll } from "motion/react";

import { cn } from "@/lib/utils";

type DrawLineProps = {
  axis: "x" | "y";
  className?: string;
};

/** A hairline that draws itself as its track scrolls through the middle of the screen. */
export function DrawLine({ axis, className }: DrawLineProps) {
  const trackRef = useRef<HTMLSpanElement>(null);
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start 85%", "end 55%"] });

  return (
    <span ref={trackRef} aria-hidden className={cn("block bg-white/15", className)}>
      <m.span
        data-reveal
        style={axis === "x" ? { scaleX: scrollYProgress } : { scaleY: scrollYProgress }}
        className={cn("block size-full bg-white/70", axis === "x" ? "origin-left" : "origin-top")}
      />
    </span>
  );
}
