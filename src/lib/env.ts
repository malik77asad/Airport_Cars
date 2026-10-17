import { z } from "zod";

/*
 * Validates environment variables once, at startup: this module is imported by next.config.ts,
 * so `next dev`, `next build` and `next start` all fail fast on a bad value.
 * Only NEXT_PUBLIC_* variables are ever exposed to the browser; secrets added here stay server-side.
 */

if (typeof window !== "undefined") {
  throw new Error("src/lib/env.ts is server-only and must not be imported by client code.");
}

const envSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z
    .url({
      protocol: /^https?$/,
      error:
        "NEXT_PUBLIC_SITE_URL must be an absolute http(s) URL, e.g. https://www.your-domain.co.uk",
    })
    .refine((url) => !url.endsWith("/"), "NEXT_PUBLIC_SITE_URL must not end with a slash"),
});

// Vercel sets VERCEL_ENV to "production" only for production deployments, never for local builds.
const isProductionDeployment = process.env.VERCEL_ENV === "production";
const productionHint =
  "Set NEXT_PUBLIC_SITE_URL to the live domain in the hosting platform's Production environment variables.";
const LOCAL_HOSTNAMES = new Set(["localhost", "127.0.0.1", "[::1]", "0.0.0.0"]);

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  throw new Error(
    [
      "Invalid environment variables (see .env.example):",
      z.prettifyError(parsed.error),
      ...(isProductionDeployment ? [productionHint] : []),
    ].join("\n"),
  );
}

const { hostname } = new URL(parsed.data.NEXT_PUBLIC_SITE_URL);

if (isProductionDeployment && (LOCAL_HOSTNAMES.has(hostname) || hostname.endsWith(".localhost"))) {
  throw new Error(
    `NEXT_PUBLIC_SITE_URL is "${parsed.data.NEXT_PUBLIC_SITE_URL}" in a production deployment. ${productionHint}`,
  );
}

declare global {
  // Lets `process.env.NEXT_PUBLIC_SITE_URL` be read as a validated string anywhere.
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace NodeJS {
    interface ProcessEnv {
      readonly NEXT_PUBLIC_SITE_URL: string;
    }
  }
}
