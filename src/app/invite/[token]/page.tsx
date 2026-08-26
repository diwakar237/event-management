"use client";

import Link from "next/link";
import { use, useState } from "react";
import { getVenue } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { parkingSummary } from "@/lib/parking";
import { useAppState } from "@/lib/store";
import type { RsvpStatus } from "@/lib/types";

export default function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params);
  const { plans, bookings, hydrated, submitRsvp, findBookingByInviteToken } = useAppState();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [rsvp, setRsvp] = useState<RsvpStatus>("yes");
  const [plusOne, setPlusOne] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const booking = findBookingByInviteToken(token);
  const plan = booking ? plans[booking.id] : Object.values(plans).find((p) => p.invitation.token === token);
  const venue = booking ? getVenue(booking.venueId) : undefined;
  const lots = venue && booking ? parkingSummary(venue, booking.guestCount) : [];

  if (!hydrated) {
    return <div className="p-10 text-center text-muted">Loading invitation…</div>;
  }

  if (!plan || !booking || !venue) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="font-display text-3xl">Invitation not found</h1>
        <p className="mt-2 text-muted">
          The host may need to open their event hub on this browser first (demo uses local storage).
        </p>
        <Link href="/" className="btn-primary mt-6 inline-flex">
          VenueAI home
        </Link>
      </div>
    );
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const ok = submitRsvp(token, { name, email, rsvp, plusOne });
    if (!ok) {
      setError("Could not save RSVP.");
      return;
    }
    setDone(true);
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-12 sm:px-6">
      <div
        className={`rounded-2xl border border-ink/10 p-8 ${
          plan.invitation.template === "corporate"
            ? "bg-ink text-cream"
            : plan.invitation.template === "modern"
              ? "bg-mist text-ink"
              : "bg-cream text-ink"
        }`}
      >
        <p className="text-xs font-semibold uppercase tracking-wide opacity-70">Invitation</p>
        <h1 className="mt-3 font-display text-4xl">{plan.invitation.title}</h1>
        <p className="mt-4 whitespace-pre-wrap opacity-90">{plan.invitation.message}</p>
        <p className="mt-6 text-sm opacity-80">
          {venue.name}
          <br />
          {formatDate(booking.eventDate)} · {booking.guestCount} guests expected
        </p>
        {plan.invitation.showParking && lots[0] ? (
          <p className="mt-4 rounded-xl bg-black/10 px-3 py-2 text-sm">
            Parking: {lots[0].name} · predicted {lots[0].predictedBucket}. {lots[0].arriveByHint}
          </p>
        ) : null}
      </div>

      {done ? (
        <div className="mt-8 rounded-2xl border border-ink/10 bg-white/80 p-6 text-center">
          <p className="font-display text-2xl text-teal">Thanks — RSVP saved</p>
          <p className="mt-2 text-muted">The host will see your response in their guest list.</p>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="mt-8 space-y-3 rounded-2xl border border-ink/10 bg-white/80 p-6">
          <h2 className="font-display text-xl">RSVP</h2>
          <label className="block space-y-1 text-sm font-semibold">
            Your name
            <input
              className="field font-normal"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </label>
          <label className="block space-y-1 text-sm font-semibold">
            Email
            <input
              type="email"
              className="field font-normal"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold">Response</legend>
            {(["yes", "no", "maybe"] as RsvpStatus[]).map((opt) => (
              <label key={opt} className="mr-4 inline-flex items-center gap-2 text-sm capitalize">
                <input
                  type="radio"
                  name="rsvp"
                  checked={rsvp === opt}
                  onChange={() => setRsvp(opt)}
                />
                {opt}
              </label>
            ))}
          </fieldset>
          {plan.invitation.allowPlusOnes ? (
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={plusOne}
                onChange={(e) => setPlusOne(e.target.checked)}
              />
              Bringing a plus-one
            </label>
          ) : null}
          {error ? <p className="text-sm text-danger">{error}</p> : null}
          <button type="submit" className="btn-primary w-full">
            Submit RSVP
          </button>
        </form>
      )}
    </div>
  );
}
