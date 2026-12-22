import type { Metadata } from "next";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <main
      id="main"
      className="flex flex-1 flex-col items-center justify-center gap-6 bg-night px-gutter pt-[calc(var(--header-height)+3rem)] pb-24 text-center on-dark lg:pb-40"
    >
      <p
        aria-hidden
        className="font-heading text-[clamp(6rem,3rem+12vw,13rem)] leading-none text-accent"
      >
        404
      </p>
      <h1 className="type-h2">Page not found</h1>
      <p className="max-w-md type-lead text-muted-foreground">
        The page you are looking for has moved or no longer exists. Head back to {siteConfig.name}{" "}
        to book your transfer.
      </p>
      <Button asChild>
        <Link href="/">Back to home</Link>
      </Button>
    </main>
  );
}
