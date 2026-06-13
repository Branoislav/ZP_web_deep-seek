"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const PAGES = [
  { href: "/1", label: "1" },
  { href: "/2", label: "2" },
  { href: "/3", label: "3" },
];

export function NavBar() {
  const pathname = usePathname();

  return (
    <nav className="flex items-center justify-center gap-6 sm:gap-8 px-4 py-4 text-sm">
      {PAGES.map(({ href, label }) => {
        const isActive = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            className={
              isActive
                ? "text-[var(--color-accent)] font-medium"
                : "text-[var(--color-muted)] hover:text-[var(--color-text)] transition-colors"
            }
          >
            {label}
          </Link>
        );
      })}
      <span className="text-[var(--color-border)] select-none">·</span>
      <Link
        href="/4"
        className={
          pathname === "/4"
            ? "text-[var(--color-accent)]"
            : "text-[var(--color-muted)] hover:text-[var(--color-text)] transition-colors"
        }
        aria-label="Admin"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      </Link>
    </nav>
  );
}
