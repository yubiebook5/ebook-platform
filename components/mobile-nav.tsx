"use client";

// Mobile page navigation stays available at the bottom of the screen.
import Link from "next/link";
import { usePathname } from "next/navigation";

const pages = [
  { href: "/", label: "Home", symbol: "⌂" },
  { href: "/catalogue", label: "Catalogue", symbol: "▤" },
  { href: "/library", label: "Digital shelf", symbol: "▧" },
  { href: "/profile", label: "Profile", symbol: "◉" },
];

export default function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="mobile-page-nav" aria-label="Mobile page navigation">
      {pages.map((page) => {
        const active = pathname === page.href;
        return (
          <Link
            key={page.href}
            href={page.href}
            className={active ? "active" : ""}
            aria-current={active ? "page" : undefined}
          >
            <span className="mobile-page-nav-icon" aria-hidden="true">{page.symbol}</span>
            <span>{page.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
