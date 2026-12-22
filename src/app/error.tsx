"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";
import { contactLinks, siteConfig } from "@/config/site";

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  return (
    <main
      id="main"
      className="flex flex-1 flex-col items-center justify-center gap-6 bg-night px-gutter pt-[calc(var(--header-height)+3rem)] pb-24 text-center on-dark lg:pb-40"
    >
      <h1 className="type-display">Something went wrong</h1>
      <p className="max-w-md type-lead text-muted-foreground">
        Sorry, {siteConfig.name} hit an unexpected problem. Please try again, or contact us on{" "}
        <a
          href={contactLinks.phone}
          className="font-semibold text-foreground underline underline-offset-4"
        >
          {siteConfig.contact.phone.display}
        </a>
        .
      </p>
      {error.digest && <p className="text-xs text-muted-foreground">Reference: {error.digest}</p>}
      <div className="flex flex-wrap justify-center gap-3">
        <Button onClick={reset}>Try again</Button>
        <Button variant="outline" asChild>
          <Link href="/">Back to home</Link>
        </Button>
      </div>
    </main>
  );
}
