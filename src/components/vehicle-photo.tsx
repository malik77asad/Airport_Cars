import Image from "next/image";

import type { VehicleId } from "@/lib/pricing";
import { cn } from "@/lib/utils";

/*
 * One front three-quarter photo per class, cut out of its background with a soft shadow under the
 * wheels, all in the same 1680 × 960 transparent frame and facing left, so any two sit together as
 * a set. Stand them on the studio utility. They show an example car of each class, not a
 * particular vehicle of ours. Every photo is CC BY-SA 4.0: the credit list below is shown on the
 * fleet page (linked from the footer) and must stay with the files, including the -dusk versions
 * on the services tiles.
 */
const WIDTH = 1680;
const HEIGHT = 960;

type Photo = {
  src: string;
  alt: string;
  credit: { title: string; author: string; source: string; changes: string };
};

const BY_SA = { name: "CC BY-SA 4.0", url: "https://creativecommons.org/licenses/by-sa/4.0/" };

const photos: Record<VehicleId, Photo> = {
  saloon: {
    src: "/vehicles/saloon-toyota-corolla-studio.webp",
    alt: "A red Toyota Corolla, an example of a saloon class car, seen from the front",
    credit: {
      title: "2019 Toyota Corolla Design VVT-i HEV 1.8 Front",
      author: "Vauxford",
      source:
        "https://commons.wikimedia.org/wiki/File:2019_Toyota_Corolla_Design_VVT-i_HEV_1.8_Front.jpg",
      changes: "cropped, mirrored, background replaced and colours toned down",
    },
  },
  estate: {
    src: "/vehicles/estate-skoda-octavia-studio.webp",
    alt: "A blue Skoda Octavia Estate, an example of an estate class car, seen from the front",
    credit: {
      title: "2023 Skoda Octavia SE Technology TSi e-Tec MHEV SA Estate 1.0 Front",
      author: "Vauxford",
      source:
        "https://commons.wikimedia.org/wiki/File:2023_Skoda_Octavia_SE_Technology_TSi_e-Tec_MHEV_SA_Estate_1.0_Front.jpg",
      changes: "cropped, mirrored, background replaced and colours toned down",
    },
  },
  executive: {
    src: "/vehicles/executive-bmw-5-series-studio.webp",
    alt: "A grey BMW 5 Series, an example of an executive class car, seen from the front",
    credit: {
      title: "2018 BMW 520d xDrive M Sport Automatic 2.0 Front",
      author: "Vauxford",
      source:
        "https://commons.wikimedia.org/wiki/File:2018_BMW_520d_xDrive_M_Sport_Automatic_2.0_Front.jpg",
      changes: "cropped, background replaced and colours adjusted",
    },
  },
  minibus: {
    src: "/vehicles/minibus-mercedes-v-class-studio.webp",
    alt: "A dark blue Mercedes-Benz V-Class people carrier, an example of a minibus class vehicle, seen from the front",
    credit: {
      title: "2018 Mercedes-Benz V250d AMG Line Automatic 2.1 Front",
      author: "Vauxford",
      source:
        "https://commons.wikimedia.org/wiki/File:2018_Mercedes-Benz_V250d_AMG_Line_Automatic_2.1_Front.jpg",
      changes: "cropped, background replaced and colours adjusted",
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
  className?: string;
};

export function VehiclePhoto({
  vehicle,
  sizes,
  priority,
  decorative,
  className,
}: VehiclePhotoProps) {
  const { src, alt } = photoFor(vehicle);
  return (
    <Image
      src={src}
      alt={decorative ? "" : alt}
      width={WIDTH}
      height={HEIGHT}
      sizes={sizes}
      priority={priority}
      className={cn("aspect-[1680/960] h-auto w-full object-contain", className)}
    />
  );
}
