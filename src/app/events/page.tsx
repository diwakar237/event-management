"use client";

import Link from "next/link";
import { getVenue } from "@/lib/data";
import { formatDate, inr } from "@/lib/format";
import { useAppState } from "@/lib/store";

export default function EventsPage() {
  const { bookings, hydrated } = useAppState();

  if (!hydrated) {
    return <div className="p-10 text-center text-muted">Loading events…</div>;
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl text-teal sm:text-4xl">My events</h1>
      <p className="mt-2 text-muted">Bookings and planning hubs saved on this device.</p>

      {bookings.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-ink/20 bg-white/50 p-8 text-center">
          <p className="font-display text-2xl">No bookings yet</p>
          <p className="mt-2 text-muted">Start with an event brief to get AI venue matches.</p>
          <Link href="/find" className="btn-primary mt-6 inline-flex">
            Find a venue
          </Link>
        </div>
      ) : (
        <ul className="mt-8 space-y-4">
          {bookings.map((b) => {
            const venue = getVenue(b.venueId);
            return (
              <li
                key={b.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ink/10 bg-white/70 p-5"
              >
                <div>
                  <p className="font-display text-xl">{b.eventName}</p>
                  <p className="text-sm text-muted">
                    {venue?.name} · {formatDate(b.eventDate)} · {b.guestCount} guests ·{" "}
                    {b.confirmationCode}
                  </p>
                  <p className="mt-1 text-sm text-teal">Deposit {inr(b.depositPaid)}</p>
                </div>
                <Link href={`/events/${b.id}`} className="btn-primary !py-2 text-sm">
                  Open hub
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
