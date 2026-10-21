import { ImageResponse } from "next/og";

import {
  LOGO_CAR_TO_PLANE,
  LOGO_PLANE_FIN,
  LOGO_PLANE_TRANSFORM,
  LOGO_PLANE_WING,
  LOGO_ROAD,
  LOGO_ROAD_STROKE,
  LOGO_STROKE,
  LOGO_VIEW_BOX,
} from "@/components/logo";
import { siteConfig } from "@/config/site";

// Satori cannot read CSS variables or load the site fonts, so the colours are hex values and the
// type falls back to the generator's plain sans.
const INK = "#0B1220";
const BRIGHT = "#60A5FA";
const ELECTRIC = "#1F5EFF";

export const alt = `${siteConfig.name}: ${siteConfig.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        padding: "72px 80px",
        background: INK,
        color: "#FFFFFF",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <svg width="124" height="62" viewBox={LOGO_VIEW_BOX}>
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
        </svg>
        <span style={{ fontSize: 44, fontWeight: 600, letterSpacing: "0.01em" }}>
          {siteConfig.name}
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column" }}>
        <div
          style={{
            fontSize: 72,
            fontWeight: 700,
            lineHeight: 1.08,
            letterSpacing: "-0.02em",
            maxWidth: 960,
          }}
        >
          {siteConfig.tagline}
        </div>
        <div style={{ marginTop: 28, fontSize: 30, color: "rgba(255, 255, 255, 0.72)" }}>
          {`${siteConfig.airport.terminals.join(" and ")} · Open 24 hours · WhatsApp or phone`}
        </div>
      </div>

      <div style={{ width: 96, height: 8, background: ELECTRIC }} />
    </div>,
    size,
  );
}
