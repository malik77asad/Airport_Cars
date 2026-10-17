import { ImageResponse } from "next/og";

// PNG version of the logo mark in icon.svg (same shapes and colours), used as the Apple touch
// icon and as the logo in structured data. Full-bleed: iOS applies its own rounded mask.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    <svg width="180" height="180" viewBox="0 0 48 48">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#F5B301" />
          <stop offset="1" stopColor="#F97316" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" fill="url(#g)" />
      <path d="M8 37C21 42 33 37 41 23 31 31 20 34 8 37Z" fill="#FFFFFF" />
      <path
        d="M10.5 0 8 -1.5H2.5L-3 -9H-5.5L-2 -1.5H-7L-9 -4.5H-11L-10 -1.2V1.2L-11 4.5H-9L-7 1.5H-2L-5.5 9H-3L2.5 1.5H8Z"
        transform="translate(26 17.5) rotate(-35) scale(1.1)"
        fill="#0B1220"
        stroke="#0B1220"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <circle cx="9" cy="37" r="3.5" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1.5" />
    </svg>,
    size,
  );
}
