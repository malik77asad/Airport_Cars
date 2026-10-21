import { ImageResponse } from "next/og";

import {
  LOGO_CAR_TO_PLANE,
  LOGO_PLANE_FIN,
  LOGO_PLANE_TRANSFORM,
  LOGO_PLANE_WING,
  LOGO_ROAD,
  LOGO_ROAD_STROKE,
  LOGO_STROKE,
} from "@/components/logo";

/*
 * PNG version of the mark on an ink tile, used as the Apple touch icon and as the logo in
 * structured data. There is room at 180px for the whole car-to-plane line, so unlike the
 * favicon it is not cropped. Full-bleed: iOS applies its own rounded mask.
 */
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

const INK = "#0B1220";
const BRIGHT = "#60A5FA";
const ELECTRIC = "#1F5EFF";

export default function AppleIcon() {
  return new ImageResponse(
    <svg width="180" height="180" viewBox="0 0 180 180">
      <rect width="180" height="180" fill={INK} />
      {/* Satori does not honour a nested <svg> viewport, so the mark is scaled with a transform. */}
      <g transform="translate(14 52) scale(1.1875)">
        <defs>
          <linearGradient
            id="mark"
            x1="9"
            y1="39.5"
            x2="119"
            y2="16"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" stopColor={ELECTRIC} />
            <stop offset="1" stopColor={BRIGHT} />
          </linearGradient>
        </defs>
        <path
          d={LOGO_ROAD}
          fill="none"
          stroke={BRIGHT}
          strokeWidth={LOGO_ROAD_STROKE}
          strokeLinecap="round"
        />
        <path
          d={LOGO_CAR_TO_PLANE}
          fill="none"
          stroke="url(#mark)"
          strokeWidth={LOGO_STROKE}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g transform={LOGO_PLANE_TRANSFORM} fill="url(#mark)">
          <polygon points={LOGO_PLANE_FIN} />
          <polygon points={LOGO_PLANE_WING} />
        </g>
      </g>
    </svg>,
    size,
  );
}
