"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

type SnapCarouselProps = {
  /** A single list whose items are the slides. */
  children: React.ReactNode;
  count: number;
  className?: string;
};

/*
 * A swipeable row of cards below lg, with small position dots that follow the scroll. Slides snap
 * to their start edge and the scrollbar is hidden. From lg the track is a plain block, so the list
 * inside can lay out as a grid, and the dots are hidden. The dots are decorative: every slide is
 * reachable by swiping or by keyboard focus.
 */
export function SnapCarousel({ children, count, className }: SnapCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    const slides = track?.firstElementChild?.children;
    if (!track || !slides) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive([...slides].indexOf(entry.target));
        }
      },
      { root: track, threshold: 0.6 },
    );
    for (const slide of slides) observer.observe(slide);
    return () => observer.disconnect();
  }, []);

  return (
    <div className={className}>
      <div
        ref={trackRef}
        className="-mx-gutter no-scrollbar snap-x snap-mandatory scroll-px-gutter overflow-x-auto px-gutter pt-2 pb-8 lg:mx-0 lg:overflow-visible lg:px-0 lg:pb-0"
      >
        {children}
      </div>
      <div aria-hidden className="-mt-2 flex justify-center gap-2 lg:hidden">
        {Array.from({ length: count }, (_, index) => (
          <span
            key={index}
            className={cn(
              "h-1.5 rounded-full transition-[width,background-color] duration-300 ease-out-quart motion-reduce:transition-none",
              index === active ? "w-5 bg-accent" : "w-1.5 bg-foreground/20",
            )}
          />
        ))}
      </div>
    </div>
  );
}
