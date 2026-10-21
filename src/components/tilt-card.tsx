"use client";

import { useRef, type PointerEvent } from "react";

import { cn } from "@/lib/utils";

const MAX_TILT_DEG = 7;

type TiltCardProps = {
  children: React.ReactNode;
  className?: string;
};

/*
 * A card that leans towards the mouse pointer in 3D, with a soft glare that follows it. Touch and
 * pen are ignored, and the tilt utility switches the effect off with reduced motion.
 */
export function TiltCard({ children, className }: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  function handleMove(event: PointerEvent<HTMLDivElement>) {
    const card = ref.current;
    if (!card || event.pointerType !== "mouse") return;
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    card.dataset.tilting = "";
    card.style.setProperty("--tilt-x", `${((0.5 - y) * MAX_TILT_DEG).toFixed(2)}deg`);
    card.style.setProperty("--tilt-y", `${((x - 0.5) * MAX_TILT_DEG).toFixed(2)}deg`);
    card.style.setProperty("--tilt-lift", "-6px");
    card.style.setProperty("--glare-x", `${(x * 100).toFixed(1)}%`);
    card.style.setProperty("--glare-y", `${(y * 100).toFixed(1)}%`);
  }

  function handleLeave() {
    const card = ref.current;
    if (!card) return;
    delete card.dataset.tilting;
    for (const name of ["--tilt-x", "--tilt-y", "--tilt-lift"]) card.style.removeProperty(name);
  }

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={cn("relative tilt", className)}
    >
      {children}
      <span aria-hidden className="tilt-glare absolute inset-0 rounded-[inherit]" />
    </div>
  );
}
