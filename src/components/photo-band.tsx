import { ParallaxImage } from "@/components/parallax-image";
import { Reveal } from "@/components/reveal";
import { siteConfig } from "@/config/site";
import { noBreak } from "@/lib/utils";

export function PhotoBand() {
  return (
    <div className="relative isolate aspect-[4/5] overflow-hidden bg-brand-navy on-dark defer-render sm:aspect-[16/9] lg:aspect-[21/9]">
      <ParallaxImage
        mode="band"
        src="/vehicles/executive.jpg"
        alt="Rear view of a white Mercedes-Benz E-Class saloon parked on a tarmac drive with trees behind"
        sizes="(max-width: 639px) 150vw, 100vw"
        imageClassName="object-cover object-[45%_50%]"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-linear-to-t from-brand-navy/95 via-brand-navy/55 to-brand-navy/10"
      />
      <div className="absolute inset-x-0 bottom-0 pb-12 lg:pb-20">
        <Reveal className="container-page">
          <p className="max-w-3xl font-heading type-h2 text-balance">
            {siteConfig.airport.terminals.map(noBreak).join(" or ")}, at any hour of the day.
          </p>
        </Reveal>
      </div>
    </div>
  );
}
