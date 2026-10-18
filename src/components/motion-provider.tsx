"use client";

import { domAnimation, LazyMotion, MotionConfig } from "motion/react";

/*
 * Loads only motion's DOM animation features (no layout or drag code), so every animated
 * element uses the lightweight `m` component. Reduced motion follows the visitor's OS setting.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
