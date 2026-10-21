import { Car, House, PlaneTakeoff } from "lucide-react";

import { siteConfig } from "@/config/site";

/*
 * The phone hero's illustration: a glowing route across a perspective grid, from a "Your door"
 * pin to the terminals pin, with a car on the way. Drawn in SVG, so it is sharp at every size and
 * costs no image download. It fills its frame (slice), and everything that matters sits in the
 * middle band, so short and tall phones both crop only empty grid. Decorative: the hero text says
 * the same thing.
 */

const VIEW = 400;
const HORIZON = 112;
const VANISH = { x: 200, y: 30 };
const FLOOR_BOTTOM = 420;

// Rows get further apart towards the viewer, which is what makes the floor read as depth.
const rows = [128, 140, 155, 174, 198, 229, 269, 320, 385];
const columns = Array.from({ length: 15 }, (_, index) => -500 + index * 100).map((bottomX) => ({
  bottomX,
  horizonX: VANISH.x + ((bottomX - VANISH.x) * (HORIZON - VANISH.y)) / (FLOOR_BOTTOM - VANISH.y),
}));

const ROUTE = "M95 304 C 170 288 120 228 200 214 S 280 192 296 158";

export function HeroRouteVisual() {
  const terminals = siteConfig.airport.terminals.join(" · ");

  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${VIEW} ${VIEW}`}
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 size-full font-sans"
    >
      <defs>
        <radialGradient id="hero-route-glow" cx="50%" cy="78%" r="60%">
          <stop offset="0%" stopColor="#1f5eff" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#1f5eff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hero-route-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset={HORIZON / VIEW} stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="1" />
        </linearGradient>
        <mask id="hero-route-floor">
          <rect width={VIEW} height={VIEW} fill="url(#hero-route-fade)" />
        </mask>
        <linearGradient id="hero-route-line" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#7ea6ff" />
          <stop offset="100%" stopColor="#1f5eff" />
        </linearGradient>
        <radialGradient id="hero-route-pin-light" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="60%" stopColor="#dbe5ff" />
          <stop offset="100%" stopColor="#9fb6ff" />
        </radialGradient>
        <radialGradient id="hero-route-pin-blue" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#7ea6ff" />
          <stop offset="55%" stopColor="#1f5eff" />
          <stop offset="100%" stopColor="#1648d6" />
        </radialGradient>
        <filter id="hero-route-blur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <filter id="hero-route-soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.5" />
        </filter>
      </defs>

      <rect width={VIEW} height={VIEW} fill="url(#hero-route-glow)" />

      {/* The floor: converging columns and widening rows, fading out towards the horizon. */}
      <g mask="url(#hero-route-floor)" stroke="#7ea6ff" strokeOpacity="0.22" strokeWidth="1">
        {rows.map((y) => (
          <line key={y} x1={-100} x2={VIEW + 100} y1={y} y2={y} />
        ))}
        {columns.map(({ bottomX, horizonX }) => (
          <line key={bottomX} x1={horizonX} y1={HORIZON} x2={bottomX} y2={FLOOR_BOTTOM} />
        ))}
      </g>

      {/* The route: a soft glow under a gradient line, with faint road markings on top. */}
      <path
        d={ROUTE}
        fill="none"
        stroke="#1f5eff"
        strokeWidth="10"
        strokeOpacity="0.6"
        filter="url(#hero-route-blur)"
      />
      <path
        d={ROUTE}
        fill="none"
        stroke="url(#hero-route-line)"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d={ROUTE}
        fill="none"
        stroke="#fff"
        strokeOpacity="0.55"
        strokeWidth="1.25"
        strokeDasharray="2 9"
        strokeLinecap="round"
      />

      {/* Start: a light pin standing on its shadow, with a house. */}
      <ellipse
        cx="95"
        cy="307"
        rx="22"
        ry="6"
        fill="#000"
        fillOpacity="0.5"
        filter="url(#hero-route-soft)"
      />
      <path d="M84 284 L95 304 L106 284 Z" fill="#9fb6ff" />
      <circle cx="95" cy="270" r="20" fill="url(#hero-route-pin-light)" />
      <House x="84" y="259" width="22" height="22" color="#1f5eff" strokeWidth={2.25} />
      <rect
        x="124"
        y="289"
        width="84"
        height="24"
        rx="12"
        fill="#fff"
        fillOpacity="0.1"
        stroke="#fff"
        strokeOpacity="0.2"
      />
      <text x="166" y="305" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">
        Your door
      </text>

      {/* On the way: the car, on a blue halo. */}
      <circle cx="200" cy="214" r="22" fill="#1f5eff" fillOpacity="0.25" />
      <ellipse
        cx="200"
        cy="226"
        rx="14"
        ry="4"
        fill="#000"
        fillOpacity="0.45"
        filter="url(#hero-route-soft)"
      />
      <circle cx="200" cy="214" r="13" fill="url(#hero-route-pin-light)" />
      <Car x="192" y="206" width="16" height="16" color="#1f5eff" strokeWidth={2.25} />

      {/* End: a smaller blue pin, further away, with a glow ring and the terminals label. */}
      <ellipse
        cx="296"
        cy="160"
        rx="14"
        ry="4"
        fill="#000"
        fillOpacity="0.5"
        filter="url(#hero-route-soft)"
      />
      <circle cx="296" cy="135" r="25" fill="none" stroke="#7ea6ff" strokeOpacity="0.35" />
      <path d="M288 144 L296 158 L304 144 Z" fill="#1648d6" />
      <circle cx="296" cy="135" r="15" fill="url(#hero-route-pin-blue)" />
      <PlaneTakeoff x="288" y="127" width="16" height="16" color="#fff" strokeWidth={2.25} />
      <rect
        x="224"
        y="86"
        width="132"
        height="24"
        rx="12"
        fill="#fff"
        fillOpacity="0.1"
        stroke="#fff"
        strokeOpacity="0.2"
      />
      <text x="290" y="102" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">
        {terminals}
      </text>
    </svg>
  );
}
