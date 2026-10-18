"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type NavLinkProps = {
  href: string;
  className?: string;
  children: React.ReactNode;
};

/** A navigation link that marks itself with aria-current="page" on its own page. */
export function NavLink({ href, className, children }: NavLinkProps) {
  const current = usePathname() === href;

  return (
    <Link href={href} aria-current={current ? "page" : undefined} className={className}>
      {children}
    </Link>
  );
}
