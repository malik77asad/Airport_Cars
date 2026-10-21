import { ImageResponse } from "next/og";

import { siteConfig } from "@/config/site";

// Satori cannot read CSS variables, so the brand colours are given as hex values here.
const INK = "#0B1220";
const BLUE = "#1F5EFF";
const BLUE_SOFT = "#7EA6FF";

export const alt = `${siteConfig.name}: ${siteConfig.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  const [firstWord, ...rest] = siteConfig.name.split(" ");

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
      <div style={{ display: "flex", fontSize: 44, fontWeight: 700, letterSpacing: "-0.02em" }}>
        <span>{firstWord}</span>
        <span style={{ color: BLUE_SOFT, marginLeft: 12 }}>{rest.join(" ")}</span>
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

      <div style={{ width: 96, height: 8, background: BLUE }} />
    </div>,
    size,
  );
}
