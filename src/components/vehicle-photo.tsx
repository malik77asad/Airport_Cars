import Image from "next/image";

import type { VehicleId } from "@/lib/pricing";
import { cn } from "@/lib/utils";

/*
 * One front three-quarter photo per class, all cropped to the same 1600 × 864 frame with the car
 * filling it and facing left, so any two sit together as a set. They show an example car of each
 * class, not a particular vehicle of ours. Every photo is CC BY-SA 4.0: the credit list below is
 * shown on the fleet page (linked from the footer) and must stay with the files.
 */
const WIDTH = 1600;
const HEIGHT = 864;

type Photo = {
  src: string;
  alt: string;
  credit: { title: string; author: string; source: string; changes: string };
};

const BY_SA = { name: "CC BY-SA 4.0", url: "https://creativecommons.org/licenses/by-sa/4.0/" };

const photos: Record<VehicleId, Photo> = {
  saloon: {
    src: "/vehicles/saloon-toyota-corolla.webp",
    alt: "A red Toyota Corolla, an example of a saloon class car, seen from the front",
    credit: {
      title: "2019 Toyota Corolla Design VVT-i HEV 1.8 Front",
      author: "Vauxford",
      source:
        "https://commons.wikimedia.org/wiki/File:2019_Toyota_Corolla_Design_VVT-i_HEV_1.8_Front.jpg",
      changes: "cropped and mirrored",
    },
  },
  estate: {
    src: "/vehicles/estate-skoda-octavia.webp",
    alt: "A blue Skoda Octavia Estate, an example of an estate class car, seen from the front",
    credit: {
      title: "2023 Skoda Octavia SE Technology TSi e-Tec MHEV SA Estate 1.0 Front",
      author: "Vauxford",
      source:
        "https://commons.wikimedia.org/wiki/File:2023_Skoda_Octavia_SE_Technology_TSi_e-Tec_MHEV_SA_Estate_1.0_Front.jpg",
      changes: "cropped and mirrored",
    },
  },
  executive: {
    src: "/vehicles/executive-bmw-5-series.webp",
    alt: "A grey BMW 5 Series, an example of an executive class car, seen from the front",
    credit: {
      title: "2018 BMW 520d xDrive M Sport Automatic 2.0 Front",
      author: "Vauxford",
      source:
        "https://commons.wikimedia.org/wiki/File:2018_BMW_520d_xDrive_M_Sport_Automatic_2.0_Front.jpg",
      changes: "cropped",
    },
  },
  minibus: {
    src: "/vehicles/minibus-mercedes-v-class.webp",
    alt: "A dark blue Mercedes-Benz V-Class people carrier, an example of a minibus class vehicle, seen from the front",
    credit: {
      title: "2018 Mercedes-Benz V250d AMG Line Automatic 2.1 Front",
      author: "Vauxford",
      source:
        "https://commons.wikimedia.org/wiki/File:2018_Mercedes-Benz_V250d_AMG_Line_Automatic_2.1_Front.jpg",
      changes: "cropped",
    },
  },
};

/** The credits the photo licence asks for, in fleet order. */
export const photoCredits = Object.values(photos).map(({ credit }) => ({
  ...credit,
  license: BY_SA,
}));

// Quote vehicle ids and fleet page slugs are the same words, so both lead here.
function photoFor(vehicle: string) {
  return photos[vehicle as VehicleId] ?? photos.saloon;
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
  /** Decorative where the car's name is already next to it, as in the quote list. */
  decorative?: boolean;
  /**
   * Fill a positioned parent and crop to it (object-cover) instead of keeping the photo's own
   * frame; aim the crop with an object-position class.
   */
  fill?: boolean;
  className?: string;
};

export function VehiclePhoto({
  vehicle,
  sizes,
  priority,
  decorative,
  fill,
  className,
}: VehiclePhotoProps) {
  const { src, alt } = photoFor(vehicle);
  if (fill) {
    return (
      <Image
        src={src}
        alt={decorative ? "" : alt}
        fill
        sizes={sizes}
        priority={priority}
        className={cn("bg-muted object-cover", className)}
      />
    );
  }
  return (
    <Image
      src={src}
      alt={decorative ? "" : alt}
      width={WIDTH}
      height={HEIGHT}
      sizes={sizes}
      priority={priority}
      className={cn("aspect-[1600/864] h-auto w-full bg-muted object-cover", className)}
    />
  );
}
