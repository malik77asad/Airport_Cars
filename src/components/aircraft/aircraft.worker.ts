/*
 * Draws the hero aircraft away from the main thread, so building the model, compiling its shaders
 * and every frame after that never hold up scrolling or typing in the booking form.
 */
import { createAircraftScene, type AircraftScene } from "@/components/aircraft/aircraft-scene";

export type AircraftWorkerRequest =
  | { type: "init"; canvas: OffscreenCanvas; width: number; height: number; pixelRatio: number }
  | { type: "resize"; width: number; height: number; pixelRatio: number }
  | { type: "play" }
  | { type: "pause" }
  | { type: "pointer"; x: number; y: number };

export type AircraftWorkerReply = { type: "ready" } | { type: "failed" };

/** Frames slower than this, on average, mean the device is struggling. */
const SLOW_FRAME_MS = 45;
const SAMPLE_FRAMES = 40;

const reply = (message: AircraftWorkerReply) => self.postMessage(message);

let scene: AircraftScene | undefined;
let size = { width: 0, height: 0, pixelRatio: 1 };
let frame = 0;
let playing = false;
let clock = 0;
let last = 0;
let samples: number[] = [];
const pointer = { x: 0, y: 0 };

function tick(now: number) {
  if (!playing || !scene) return;
  // Time stands still while paused, so the aircraft carries on from where it was.
  const elapsed = last ? now - last : 16;
  last = now;
  clock += Math.min(elapsed, 100) / 1000;
  scene.render(clock, pointer);

  samples.push(elapsed);
  if (samples.length === SAMPLE_FRAMES) {
    const average = samples.reduce((sum, value) => sum + value, 0) / SAMPLE_FRAMES;
    samples = [];
    if (average > SLOW_FRAME_MS) {
      if (size.pixelRatio <= 1) {
        // Already at the lowest quality: leave the still picture to it.
        playing = false;
        reply({ type: "failed" });
        return;
      }
      size = { ...size, pixelRatio: 1 };
      scene.resize(size.width, size.height, size.pixelRatio);
    }
  }
  frame = requestAnimationFrame(tick);
}

self.onmessage = ({ data }: MessageEvent<AircraftWorkerRequest>) => {
  try {
    switch (data.type) {
      case "init":
        size = { width: data.width, height: data.height, pixelRatio: data.pixelRatio };
        scene = createAircraftScene(data.canvas);
        data.canvas.addEventListener("webglcontextlost", () => {
          playing = false;
          reply({ type: "failed" });
        });
        scene.resize(size.width, size.height, size.pixelRatio);
        scene.render(0);
        reply({ type: "ready" });
        break;
      case "resize":
        size = { width: data.width, height: data.height, pixelRatio: data.pixelRatio };
        scene?.resize(size.width, size.height, size.pixelRatio);
        scene?.render(clock, pointer);
        break;
      case "play":
        if (playing) break;
        playing = true;
        last = 0;
        samples = [];
        frame = requestAnimationFrame(tick);
        break;
      case "pause":
        playing = false;
        cancelAnimationFrame(frame);
        break;
      case "pointer":
        pointer.x = data.x;
        pointer.y = data.y;
        break;
    }
  } catch {
    playing = false;
    reply({ type: "failed" });
  }
};
