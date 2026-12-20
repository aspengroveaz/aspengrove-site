"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";

// A link to a section (href ends in #id). Next's <Link> skips scrolling when the
// URL already has that hash, so a second tap on "Request a showing" did nothing.
// When the section is on the current page, scroll to it ourselves every time.
export function JumpLink({ href, onClick, ...rest }: ComponentProps<typeof Link> & { href: string }) {
  const pathname = usePathname();
  const [pathAndQuery, id] = href.split("#");
  const samePage = Boolean(id) && (pathAndQuery.split("?")[0] || pathname) === pathname;
  return (
    <Link
      href={href}
      scroll={samePage ? false : undefined}
      onClick={(e) => {
        onClick?.(e);
        if (!samePage) return;
        const target = document.getElementById(id);
        if (!target) return;
        const hasQuery = pathAndQuery.includes("?");
        if (!hasQuery) {
          e.preventDefault();
          history.replaceState(history.state, "", `#${id}`);
        }
        requestAnimationFrame(() => target.scrollIntoView({ behavior: "smooth", block: "start" }));
      }}
      {...rest}
    />
  );
}
