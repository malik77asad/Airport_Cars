"use client";

import { useRef, useSyncExternalStore } from "react";
import Image, { type ImageProps } from "next/image";
import { m, useScroll, useTransform } from "motion/react";

import { cn } from "@/lib/utils";

type ParallaxImageProps = Omit<ImageProps, "fill" | "className"> & {
  /** "hero" drifts as the page scrolls away from the top; "band" drifts while it crosses the screen. */
  mode: "hero" | "band";
  /** Starts slightly enlarged and settles over two seconds (from lg, see the settle utility). */
  settle?: boolean;
  imageClassName?: string;
};

const LARGE_SCREEN = "(min-width: 64rem)";

function subscribeToLargeScreen(onChange: () => void) {
  const query = window.matchMedia(LARGE_SCREEN);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** True from the lg breakpoint. False on the server and during hydration. */
function useLargeScreen() {
  return useSyncExternalStore(
    subscribeToLargeScreen,
    () => window.matchMedia(LARGE_SCREEN).matches,
    () => false,
  );
}

/*
 * A photo that moves a little slower than the page inside a masked frame, from lg only; below lg
 * it stays still so phones scroll smoothly. On large screens the image layer is 16% taller than
 * the frame and travels at most 6% of its own height, so its edges never show. The frame fills
 * its positioned parent.
 */
export function ParallaxImage({
  mode,
  settle = false,
  imageClassName,
  alt,
  ...imageProps
}: ParallaxImageProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const large = useLargeScreen();
  const { scrollYProgress } = useScroll({
    target: frameRef,
    offset: mode === "hero" ? ["start start", "end start"] : ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], mode === "hero" ? ["0%", "6%"] : ["-6%", "6%"]);

  return (
    <div ref={frameRef} className="absolute inset-0 overflow-hidden">
      <m.div
        data-reveal
        style={large ? { y } : undefined}
        className="absolute inset-0 lg:inset-x-0 lg:-inset-y-[8%]"
      >
        <div className={cn("absolute inset-0", settle && "settle")}>
          <Image alt={alt} fill className={imageClassName} {...imageProps} />
        </div>
      </m.div>
    </div>
  );
}
