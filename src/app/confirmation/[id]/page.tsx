"use client";

import Link from "next/link";
import { use } from "react";
import { getVenue } from "@/lib/data";
import { formatDate, inr } from "@/lib/format";
import { useAppState } from "@/lib/store";

export default function ConfirmationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { bookings, hydrated } = useAppState();
  const booking = bookings.find((b) => b.id === id);
  const venue = booking ? getVenue(booking.venueId) : undefined;

  if (!hydrated) {
    return <div className="p-10 text-center text-muted">Loading confirmation…</div>;
  }

  if (!booking || !venue) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="font-display text-3xl">Booking not found</h1>
        <Link href="/events" className="btn-primary mt-6 inline-flex">
          My events
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
      <div className="animate-rise rounded-2xl border border-ink/10 bg-white/80 p-8 text-center shadow-[0_20px_50px_-30px_rgba(15,36,34,0.5)]">
        <p className="text-sm font-semibold uppercase tracking-wide text-sand">Confirmed</p>
        <h1 className="mt-2 font-display text-4xl text-teal">You&apos;re booked</h1>
        <p className="mt-3 text-lg">{booking.eventName}</p>
        <p className="mt-1 text-muted">
          {venue.name} · {formatDate(booking.eventDate)} · {booking.guestCount} guests
        </p>
        <p className="mt-4 text-sm">
          Confirmation <strong>{booking.confirmationCode}</strong>
        </p>
        <p className="mt-1 text-sm text-muted">
          Deposit paid {inr(booking.depositPaid)} · Balance due {inr(booking.balanceDue)}
        </p>
      </div>

      <div className="animate-rise-delay-1 mt-8">
        <h2 className="font-display text-2xl">Next: complete your event</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {[
            { href: `/events/${booking.id}?tab=budget`, label: "Generate budget" },
            { href: `/events/${booking.id}?tab=timeline`, label: "Build timeline" },
            { href: `/events/${booking.id}?tab=invites`, label: "Create invitation" },
            { href: `/events/${booking.id}?tab=vendors`, label: "Add vendors" },
            { href: `/events/${booking.id}?tab=parking`, label: "Parking for guests" },
            { href: `/events/${booking.id}`, label: "Open event hub" },
          ].map((a) => (
            <Link key={a.href} href={a.href} className="btn-secondary justify-start">
              {a.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
