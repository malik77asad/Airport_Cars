"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

import type {
  AircraftWorkerReply,
  AircraftWorkerRequest,
} from "@/components/aircraft/aircraft.worker";
import { cn } from "@/lib/utils";

const MAX_PIXEL_RATIO = 1.75;
const CROSSFADE_MS = 450;

/** Large screens only, and never with reduced motion, data saving or an old browser. */
function canGoLive() {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return (
    window.matchMedia("(min-width: 64rem)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
    !connection?.saveData &&
    typeof OffscreenCanvas !== "undefined" &&
    "transferControlToOffscreen" in HTMLCanvasElement.prototype
  );
}

/*
 * The hero's aircraft. Everyone first gets a still picture, rendered from the same 3D scene. On
 * large screens, once the page has settled, a worker draws the live aircraft on a canvas over the
 * still, starting from exactly the same pose, and the two cross over. It then drifts gently and
 * leans a little with the mouse. It stops while it is off screen or the tab is hidden, and falls
 * back to the still if the device cannot keep up.
 */
export function AircraftStage({ className }: { className?: string }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"still" | "crossing" | "live">("still");

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !canGoLive()) return;

    let worker: Worker | undefined;
    let canvas: HTMLCanvasElement | undefined;
    let live = false;
    let onScreen = true;
    let crossfade = 0;
    const cleanups: (() => void)[] = [];
    const send = (message: AircraftWorkerRequest, transfer: Transferable[] = []) =>
      worker?.postMessage(message, transfer);
    const pixelRatio = () => Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);

    const updatePlayback = () => {
      if (live) send({ type: onScreen && !document.hidden ? "play" : "pause" });
    };

    const stop = () => {
      live = false;
      window.clearTimeout(crossfade);
      worker?.terminate();
      worker = undefined;
      canvas?.remove();
      setState("still");
    };

    const start = () => {
      canvas = document.createElement("canvas");
      canvas.setAttribute("aria-hidden", "true");
      canvas.className = "absolute inset-0 size-full";
      stage.append(canvas);
      try {
        const offscreen = canvas.transferControlToOffscreen();
        worker = new Worker(new URL("./aircraft.worker.ts", import.meta.url));
        worker.onerror = stop;
        worker.onmessage = ({ data }: MessageEvent<AircraftWorkerReply>) => {
          if (data.type === "failed") return stop();
          setState("crossing");
          crossfade = window.setTimeout(() => {
            setState("live");
            live = true;
            updatePlayback();
          }, CROSSFADE_MS);
        };
        const { clientWidth: width, clientHeight: height } = stage;
        send({ type: "init", canvas: offscreen, width, height, pixelRatio: pixelRatio() }, [
          offscreen,
        ]);
      } catch {
        stop();
        return;
      }

      const sizes = new ResizeObserver(() => {
        const { clientWidth: width, clientHeight: height } = stage;
        if (width && height) send({ type: "resize", width, height, pixelRatio: pixelRatio() });
      });
      sizes.observe(stage);
      const visibility = new IntersectionObserver(([entry]) => {
        onScreen = entry.isIntersecting;
        updatePlayback();
      });
      visibility.observe(stage);
      const lean = (event: PointerEvent) => {
        if (event.pointerType !== "mouse" || !live || !onScreen) return;
        send({
          type: "pointer",
          x: (event.clientX / window.innerWidth) * 2 - 1,
          y: (event.clientY / window.innerHeight) * 2 - 1,
        });
      };
      window.addEventListener("pointermove", lean, { passive: true });
      document.addEventListener("visibilitychange", updatePlayback);
      cleanups.push(
        () => sizes.disconnect(),
        () => visibility.disconnect(),
        () => window.removeEventListener("pointermove", lean),
        () => document.removeEventListener("visibilitychange", updatePlayback),
      );
    };

    // After the page has loaded and the browser is idle: the 3D code never competes with it.
    let idle = 0;
    const schedule = () => {
      idle = window.requestIdleCallback
        ? window.requestIdleCallback(start, { timeout: 2500 })
        : window.setTimeout(start, 600);
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });

    return () => {
      window.removeEventListener("load", schedule);
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
      for (const cleanup of cleanups) cleanup();
      stop();
    };
  }, []);

  return (
    <div
      ref={stageRef}
      data-state={state}
      className={cn(
        "relative aspect-[16/10] [&>canvas]:opacity-0 [&>canvas]:transition-opacity [&>canvas]:duration-400 data-[state=crossing]:[&>canvas]:opacity-100 data-[state=live]:[&>canvas]:opacity-100",
        className,
      )}
    >
      <Image
        src="/images/aircraft-hero.webp"
        alt="A white twin-engine passenger aircraft in flight at dusk, its cabin windows lit"
        fill
        priority
        sizes="(min-width: 1024px) 62vw, 125vw"
        className={cn("object-contain", state === "live" && "invisible")}
      />
    </div>
  );
}
