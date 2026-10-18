"use client";

import { useRef } from "react";
import Image, { type ImageProps } from "next/image";
import { m, useScroll, useTransform } from "motion/react";

import { EASE_OUT } from "@/components/reveal";

type ParallaxImageProps = Omit<ImageProps, "fill" | "className"> & {
  /** "hero" drifts as the page scrolls away from the top; "band" drifts while it crosses the screen. */
  mode: "hero" | "band";
  /** Starts slightly enlarged and settles over two seconds. */
  settle?: boolean;
  imageClassName?: string;
};

/*
 * A photo that moves a little slower than the page inside a masked frame. The image layer is 16%
 * taller than the frame and travels at most 6% of its own height, so its edges never show.
 * The frame fills its positioned parent.
 */
export function ParallaxImage({
  mode,
  settle = false,
  imageClassName,
  alt,
  ...imageProps
}: ParallaxImageProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: frameRef,
    offset: mode === "hero" ? ["start start", "end start"] : ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], mode === "hero" ? ["0%", "6%"] : ["-6%", "6%"]);

  return (
    <div ref={frameRef} className="absolute inset-0 overflow-hidden">
      <m.div data-reveal style={{ y }} className="absolute inset-x-0 -inset-y-[8%]">
        <m.div
          data-reveal
          className="absolute inset-0"
          initial={settle ? { scale: 1.08 } : false}
          animate={{ scale: 1 }}
          transition={{ duration: 2, ease: EASE_OUT }}
        >
          <Image alt={alt} fill className={imageClassName} {...imageProps} />
        </m.div>
      </m.div>
    </div>
  );
}
