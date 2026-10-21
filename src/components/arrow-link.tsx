import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";

type ArrowLinkProps = {
  href: string;
  children: React.ReactNode;
  /** Opens in a new tab, for WhatsApp links. */
  external?: boolean;
  className?: string;
};

/** A text link with an underline that draws in and an arrow that slides on hover. */
export function ArrowLink({ href, children, external = false, className }: ArrowLinkProps) {
  const content = (
    <>
      <span className="link-underline">{children}</span>
      <ArrowRight
        aria-hidden
        className="size-4 transition-transform duration-300 ease-out-quart group-hover/arrow:translate-x-1 motion-reduce:transition-none"
      />
    </>
  );
  const linkClass = cn(
    "group/arrow press inline-flex min-h-12 items-center gap-2 text-sm font-semibold text-accent transition-[opacity,scale] duration-300 active:opacity-80 motion-reduce:transition-none",
    className,
  );

  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
      {content}
    </a>
  ) : (
    <Link href={href} className={linkClass}>
      {content}
    </Link>
  );
}
