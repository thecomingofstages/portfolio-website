"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

export const NAV_LINKS = [
  { href: "/projects", label: "Projects" },
  { href: "/tracks", label: "Tracks" },
  { href: "/join", label: "Join" },
] as const;

export function isCurrent(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** `hidden`: the hrefs of the links to leave out (components/SiteNav.tsx). */
export default function Nav({ hidden = [] }: { hidden?: string[] }) {
  const pathname = usePathname() ?? "/";

  // Sticky, as frosted glass over the page scrolling under it.
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/60 backdrop-blur-md">
      <nav
        aria-label="Main"
        className="page-width flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3"
      >
        <Link
          href="/"
          aria-current={pathname === "/" ? "page" : undefined}
          className="block rounded-nav p-1 focus-visible:outline-2 focus-visible:outline-accent"
        >
          <Image src="/logo.png" alt="The Coming of Stages" width={412} height={359} priority className="h-10 w-auto" />
        </Link>
        <ul className="flex flex-wrap items-center gap-1 sm:gap-2">
          {NAV_LINKS.filter(({ href }) => !hidden.includes(href)).map(({ href, label }) => {
            const current = isCurrent(pathname, href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={current ? "page" : undefined}
                  className={`block rounded-nav px-3 py-2 underline-offset-8 transition-colors focus-visible:outline-2 focus-visible:outline-accent ${
                    current
                      ? "font-bold text-accent underline decoration-2"
                      : "text-muted hover:text-accent-hover"
                  }`}
                >
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
