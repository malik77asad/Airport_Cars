import { useId } from "react";

import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

type LogoProps = {
  variant?: "light" | "dark";
  showWordmark?: boolean;
  className?: string;
};

const PLANE_PATH =
  "M10.5 0 8 -1.5H2.5L-3 -9H-5.5L-2 -1.5H-7L-9 -4.5H-11L-10 -1.2V1.2L-11 4.5H-9L-7 1.5H-2L-5.5 9H-3L2.5 1.5H8Z";
const ROUTE_PATH = "M8 37C21 42 33 37 41 23 31 31 20 34 8 37Z";

function LogoMark({ className, label }: { className?: string; label?: string }) {
  const gradientId = useId();

  return (
    <svg
      viewBox="0 0 48 48"
      className={cn("shrink-0", className)}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      <defs>
        <linearGradient
          id={gradientId}
          x1="0"
          y1="0"
          x2="48"
          y2="48"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" style={{ stopColor: "var(--color-brand-amber)" }} />
          <stop offset="1" style={{ stopColor: "var(--color-brand-orange)" }} />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="12" fill={`url(#${gradientId})`} />
      <path d={ROUTE_PATH} fill="#fff" />
      <path
        d={PLANE_PATH}
        transform="translate(26 17.5) rotate(-35) scale(1.1)"
        className="fill-brand-navy stroke-brand-navy"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <circle cx="9" cy="37" r="3.5" className="fill-brand-sky" stroke="#fff" strokeWidth="1.5" />
    </svg>
  );
}

export function Logo({ variant = "light", showWordmark = true, className }: LogoProps) {
  if (!showWordmark) {
    return <LogoMark label={siteConfig.name} className={cn("size-10", className)} />;
  }

  const [first, ...rest] = siteConfig.name.split(" ");

  return (
    <span
      role="img"
      aria-label={siteConfig.name}
      className={cn("inline-flex items-center gap-[0.4em] text-2xl leading-none", className)}
    >
      <LogoMark className="size-[1.6em]" />
      <span className="font-sans font-extrabold tracking-tight whitespace-nowrap">
        <span className={variant === "dark" ? "text-white" : "text-brand-navy"}>{first}</span>
        {rest.length > 0 && (
          <span className="bg-linear-to-r from-brand-amber to-brand-orange bg-clip-text text-transparent">
            {` ${rest.join(" ")}`}
          </span>
        )}
      </span>
    </span>
  );
}
