"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

type NavItem = { readonly label: string; readonly href: string };

/*
 * The home page tells the same story as the inner pages, section by section. While it scrolls, the
 * indicator moves to the page each section belongs to. The value is the section's id.
 */
const HOME_SECTIONS: Record<string, string> = {
  "/fleet": "fleet",
  "/services": "services",
  "/areas": "areas",
  "/faq": "faq",
  "/contact": "contact",
};
/** How far down the screen a section's top has to reach before it counts as the current one. */
const READING_LINE = 0.4;

/** The nav item to mark: the page itself, or on the home page the section being read. */
function useActiveHref(items: readonly NavItem[]) {
  const pathname = usePathname();
  const [section, setSection] = useState("/");

  useEffect(() => {
    if (pathname !== "/") return;
    let frame = 0;
    const check = () => {
      frame = 0;
      const line = window.innerHeight * READING_LINE;
      let current = "/";
      for (const { href } of items) {
        const element = HOME_SECTIONS[href] && document.getElementById(HOME_SECTIONS[href]);
        if (element && element.getBoundingClientRect().top <= line) current = href;
      }
      setSection(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, [pathname, items]);

  if (pathname === "/") return section;
  if (pathname.startsWith("/taxi-to-manchester-airport")) return "/areas";
  return items.find(({ href }) => href === pathname)?.href;
}

/**
 * The page links with one ivory pill that slides under the current link. The pill is measured from
 * the links themselves, so it follows any label length, font or zoom level. Until it has been
 * measured (and without JavaScript) the current link is simply underlined.
 */
export function NavTrack({ items }: { items: readonly NavItem[] }) {
  const pathname = usePathname();
  const active = useActiveHref(items);
  const listRef = useRef<HTMLUListElement>(null);
  const [box, setBox] = useState<{ left: number; width: number }>();

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => {
      const link = active && list.querySelector<HTMLElement>(`a[href="${active}"]`);
      if (!link || link.offsetWidth === 0) {
        setBox((current) => current && { ...current, width: 0 });
        return;
      }
      setBox({ left: link.offsetLeft, width: link.offsetWidth });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, [active]);

  const marked = Boolean(box && box.width > 0);

  return (
    <nav aria-label="Main" className="hidden lg:block">
      <ul ref={listRef} className="relative flex items-center rounded-full bg-white/6 p-1">
        <li
          aria-hidden
          role="presentation"
          style={{ transform: `translateX(${box?.left ?? 0}px)`, width: box?.width ?? 0 }}
          className={cn(
            "absolute inset-y-1 left-0 rounded-full bg-ivory transition-[transform,width,opacity] duration-500 ease-out-quart motion-reduce:transition-none",
            !marked && "opacity-0",
          )}
        />
        {items.map(({ label, href }) => {
          const current = href === active;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={pathname === href ? "page" : current ? "location" : undefined}
                className={cn(
                  "relative inline-flex h-11 items-center rounded-full px-3.5 text-sm font-semibold transition-colors duration-300 motion-reduce:transition-none xl:px-5",
                  current && marked && "text-ink",
                  current && !marked && "underline underline-offset-8",
                  !current && "text-foreground/75 hover:text-foreground",
                )}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
