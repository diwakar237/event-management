"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAppState } from "@/lib/store";

const links = [
  { href: "/find", label: "Find" },
  { href: "/events", label: "My events" },
  { href: "/vendors", label: "Vendors" },
];

export function Header() {
  const pathname = usePathname();
  const { bookings, shortlist } = useAppState();

  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="font-display text-xl tracking-tight text-teal sm:text-2xl">
          VenueAI
        </Link>
        <nav className="flex items-center gap-1 sm:gap-2">
          {links.map((l) => {
            const active = pathname === l.href || pathname.startsWith(l.href + "/");
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-lg px-2.5 py-1.5 text-sm font-semibold transition sm:px-3 ${
                  active ? "bg-mist text-teal" : "text-muted hover:text-ink"
                }`}
              >
                {l.label}
                {l.href === "/events" && bookings.length > 0 ? (
                  <span className="ml-1 text-xs text-sand">({bookings.length})</span>
                ) : null}
              </Link>
            );
          })}
          {shortlist.length > 0 ? (
            <span className="hidden text-xs text-muted sm:inline">
              Shortlist {shortlist.length}/3
            </span>
          ) : null}
          <Link href="/find" className="btn-primary ml-1 hidden !px-3 !py-2 text-sm sm:inline-flex">
            Start brief
          </Link>
        </nav>
      </div>
    </header>
  );
}
