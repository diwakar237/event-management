"use client";

import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-ink/10 bg-ink text-cream">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="font-display text-lg">VenueAI</p>
          <p className="mt-1 max-w-md text-sm text-cream/70">
            AI event OS — from the right room to the last RSVP.
          </p>
        </div>
        <div className="flex gap-4 text-sm text-cream/80">
          <Link href="/find">Find a venue</Link>
          <Link href="/vendors">Vendors</Link>
          <Link href="/events">My events</Link>
        </div>
      </div>
    </footer>
  );
}
