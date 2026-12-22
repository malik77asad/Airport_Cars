import type { NextConfig } from "next";

import "./src/lib/env";

const isDev = process.env.NODE_ENV === "development";

/*
 * Third-party origins, per directive. Add them here when the integrations land:
 * - Stripe:      script/frame "https://js.stripe.com", connect "https://api.stripe.com"
 * - Google Maps: script/connect "https://maps.googleapis.com", img "https://maps.gstatic.com"
 */
const thirdPartySources = {
  script: [],
  connect: [],
  frame: [],
  img: [],
} satisfies Record<string, string[]>;

const contentSecurityPolicy = {
  "default-src": ["'self'"],
  // 'unsafe-inline' is required by Next.js inline bootstrap scripts without a per-request nonce;
  // 'unsafe-eval' is only needed by the development server for hot reloading.
  "script-src": [
    "'self'",
    "'unsafe-inline'",
    ...(isDev ? ["'unsafe-eval'"] : []),
    ...thirdPartySources.script,
  ],
  "style-src": ["'self'", "'unsafe-inline'"],
  "img-src": ["'self'", "data:", "blob:", ...thirdPartySources.img],
  "font-src": ["'self'"],
  "connect-src": ["'self'", ...(isDev ? ["ws:"] : []), ...thirdPartySources.connect],
  "frame-src": thirdPartySources.frame.length > 0 ? thirdPartySources.frame : ["'none'"],
  "object-src": ["'none'"],
  "base-uri": ["'self'"],
  "form-action": ["'self'"],
  "frame-ancestors": ["'none'"],
  ...(isDev ? {} : { "upgrade-insecure-requests": [] }),
};

const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value: Object.entries(contentSecurityPolicy)
      .map(([directive, sources]) => [directive, ...sources].join(" "))
      .join("; "),
  },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // 90 is for the skies: their long, dark gradients show bands at 75.
  images: { qualities: [75, 90] },
  experimental: {
    optimizePackageImports: ["radix-ui"],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  /*
   * "motion/react" re-exports framer-motion through a namespace object, which stops webpack from
   * tree-shaking it and ships every feature (about 26 kB gzipped extra). Pointing the import at
   * the module it re-exports keeps the same API while only the features in use are bundled.
   */
  webpack(config: { resolve: { alias: Record<string, string> } }) {
    config.resolve.alias["motion/react$"] = "framer-motion";
    return config;
  },
};

export default nextConfig;
