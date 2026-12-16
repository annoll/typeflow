"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_LINKS = [
  { href: "/practice", label: "Practice" },
  { href: "/stats", label: "Stats" },
  { href: "/settings", label: "Settings" },
] as const;

export function TopNav() {
  const pathname = usePathname();

  return (
    <header className="typing-chrome border-b border-border">
      <div className="mx-auto flex h-14 w-full max-w-[1040px] items-center justify-between gap-3 px-4 md:px-6 lg:h-16 lg:px-8">
        <Link
          href="/"
          aria-current={pathname === "/" ? "page" : undefined}
          className="flex min-h-11 items-center text-h2 font-semibold"
        >
          typeflow
        </Link>
        <nav aria-label="Main">
          <ul className="flex gap-1 sm:gap-4">
            {NAV_LINKS.map(({ href, label }) => {
              const isActive =
                pathname === href || pathname.startsWith(`${href}/`);

              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={isActive ? "page" : undefined}
                    className="flex min-h-11 min-w-11 items-center justify-center px-2 text-small text-text-muted transition-colors hover:text-text aria-[current=page]:text-text aria-[current=page]:underline aria-[current=page]:decoration-accent aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8"
                  >
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
