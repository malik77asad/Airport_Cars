"use client";

import type { ComponentProps } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

type NavLinkProps = Omit<ComponentProps<typeof Link>, "href"> & {
  href: string;
};

/**
 * A navigation link that marks itself with aria-current="page" on its own page. Every other prop
 * is passed through, so wrappers such as the mobile menu's DialogClose can attach the click
 * handler that closes the menu.
 */
export function NavLink({ href, ...props }: NavLinkProps) {
  const current = usePathname() === href;

  return <Link href={href} aria-current={current ? "page" : undefined} {...props} />;
}
