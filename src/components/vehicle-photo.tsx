import Image from "next/image";

import type { VehicleId } from "@/lib/pricing";
import { cn } from "@/lib/utils";

/*
 * The four vehicle photos are one matched set: every file is 1200 × 451 with a transparent
 * background, the same camera angle and scale, and the wheels on the same ground line, 7px above
 * the bottom edge of the file. The empty space inside each file is what keeps them aligned, so
 * every photo is shown in the same box (the file's own ratio, object-fit: contain) and only ever
 * scaled as a whole: no crop, no trim, no size for one vehicle on its own.
 */
const WIDTH = 1200;
const HEIGHT = 451;

const photos: Record<VehicleId, { src: string; alt: string }> = {
  saloon: { src: "/vehicles/saloon.webp", alt: "Side view of a saloon car" },
  estate: { src: "/vehicles/estate.webp", alt: "Side view of an estate car" },
  executive: { src: "/vehicles/executive.webp", alt: "Side view of an executive car" },
  minibus: { src: "/vehicles/minibus.webp", alt: "Side view of an eight-seat people carrier" },
};

// Quote vehicle ids and fleet page slugs both lead here; the fleet calls the minibus "mpv".
function photoFor(vehicle: string) {
  return photos[(vehicle === "mpv" ? "minibus" : vehicle) as VehicleId] ?? photos.saloon;
}

type VehiclePhotoProps = {
  /** A quote vehicle id or a fleet slug. */
  vehicle: string;
  /**
   * The photo's own rendered width at each breakpoint (not its container's), so the browser
   * fetches the smallest file that is still sharp at the screen's pixel density.
   */
  sizes: string;
  /** Only for a photo that is on screen without scrolling. */
  priority?: boolean;
  className?: string;
};

export function VehiclePhoto({ vehicle, sizes, priority, className }: VehiclePhotoProps) {
  const { src, alt } = photoFor(vehicle);
  return (
    <Image
      src={src}
      alt={alt}
      width={WIDTH}
      height={HEIGHT}
      sizes={sizes}
      priority={priority}
      className={cn("aspect-[1200/451] h-auto w-full object-contain", className)}
    />
  );
}
