"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { ParkingModule } from "@/components/ParkingModule";
import { getVenue, VENDOR_CATEGORY_LABEL } from "@/lib/data";
import { inr } from "@/lib/format";
import { parkingSummary } from "@/lib/parking";
import { defaultBrief } from "@/lib/recommend";
import { matchVendors, useAppState } from "@/lib/store";
import type { EventType } from "@/lib/types";

function VenueBookingPanel({ venueId }: { venueId: string }) {
  const venue = getVenue(venueId)!;
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toggleShortlist, shortlist } = useAppState();

  const [packageId, setPackageId] = useState(venue.packages[0]?.id ?? "");
  const [date, setDate] = useState(defaultBrief.date);
  const [guests, setGuests] = useState(
    venue.id === "skyline-rooftop" ? 80 : Math.min(150, venue.seatedCapacity),
  );
  const [eventType, setEventType] = useState<EventType>(venue.eventTypes[0]);
  const [selectedVendors, setSelectedVendors] = useState<string[]>([]);

  const lots = useMemo(() => parkingSummary(venue, guests), [venue, guests]);
  const suggested = useMemo(
    () =>
      matchVendors({ eventType, guestCount: guests, area: venue.area }).slice(0, 4),
    [eventType, guests, venue.area],
  );

  const pkg = venue.packages.find((p) => p.id === packageId) ?? venue.packages[0];
  const unavailable = venue.unavailableDates.includes(date);
  const shortlisted = shortlist.includes(venue.id);
  const focusBook = searchParams.get("book") === "1";

  function toggleVendor(vid: string) {
    setSelectedVendors((prev) =>
      prev.includes(vid) ? prev.filter((x) => x !== vid) : [...prev, vid],
    );
  }

  function continueBook() {
    const q = new URLSearchParams({
      venueId: venue.id,
      packageId: pkg.id,
      date,
      guests: String(guests),
      eventType,
      vendors: selectedVendors.join(","),
    });
    router.push(`/checkout?${q.toString()}`);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div
        className="relative h-56 overflow-hidden rounded-2xl sm:h-72"
        style={{ background: venue.imageGradient }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/20 to-transparent" />
        <div className="absolute bottom-5 left-5 right-5">
          <p className="text-sm text-cream/80">
            {venue.eventTypes.join(" · ")} · {venue.area}
          </p>
          <h1 className="font-display text-3xl text-cream sm:text-5xl">{venue.name}</h1>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_0.9fr]">
        <div className="space-y-8">
          <section>
            <p className="text-lg text-muted">{venue.tagline}</p>
            <p className="mt-3 leading-relaxed">{venue.description}</p>
            <div className="mt-4 flex flex-wrap gap-3 text-sm text-muted">
              <span>Seated {venue.seatedCapacity}</span>
              <span>·</span>
              <span>Standing {venue.standingCapacity}</span>
              <span>·</span>
              <span>
                ★ {venue.rating} ({venue.reviewCount})
              </span>
              <span>·</span>
              <span>From {inr(venue.priceFrom)}</span>
            </div>
          </section>

          <section>
            <h2 className="font-display text-2xl">Amenities</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {venue.amenities.map((a) => (
                <span key={a} className="chip">
                  {a}
                </span>
              ))}
            </div>
          </section>

          <section>
            <h2 className="font-display text-2xl">Packages</h2>
            <ul className="mt-3 space-y-3">
              {venue.packages.map((p) => (
                <li key={p.id} className="rounded-xl border border-ink/10 bg-white/60 p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-semibold">{p.name}</p>
                    <p className="text-teal">{inr(p.priceFrom)}</p>
                  </div>
                  <p className="mt-1 text-sm text-muted">{p.includes.join(" · ")}</p>
                </li>
              ))}
            </ul>
          </section>

          <ParkingModule lots={lots} />

          <section>
            <h2 className="font-display text-2xl">Suggested vendors</h2>
            <p className="mt-1 text-sm text-muted">
              Matched to {eventType}, {guests} guests, near {venue.area}.
            </p>
            <ul className="mt-4 space-y-3">
              {suggested.map((v) => (
                <li
                  key={v.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink/10 bg-white/60 px-4 py-3"
                >
                  <div>
                    <p className="font-semibold">{v.name}</p>
                    <p className="text-sm text-muted">
                      {VENDOR_CATEGORY_LABEL[v.category]} · from{" "}
                      {v.category === "caterer"
                        ? `${inr(v.priceFrom)}/guest`
                        : inr(v.priceFrom)}{" "}
                      · ★ {v.rating}
                    </p>
                  </div>
                  <button
                    type="button"
                    className={`btn-secondary !py-2 text-sm ${
                      selectedVendors.includes(v.id) ? "!border-teal !bg-mist" : ""
                    }`}
                    onClick={() => toggleVendor(v.id)}
                  >
                    {selectedVendors.includes(v.id) ? "Attached" : "Attach"}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside
          className={`h-fit rounded-2xl border border-ink/10 bg-white/80 p-5 shadow-[0_16px_40px_-24px_rgba(15,36,34,0.55)] lg:sticky lg:top-24 ${
            focusBook ? "ring-2 ring-sand" : ""
          }`}
        >
          <h2 className="font-display text-2xl">Book this venue</h2>
          <div className="mt-4 space-y-3">
            <label className="block space-y-1 text-sm font-semibold">
              Date
              <input
                type="date"
                className="field font-normal"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>
            {unavailable ? (
              <p className="text-sm text-danger">Unavailable on this date — pick another.</p>
            ) : (
              <p className="text-sm text-live">Available on this date</p>
            )}
            <label className="block space-y-1 text-sm font-semibold">
              Package
              <select
                className="field font-normal"
                value={pkg.id}
                onChange={(e) => setPackageId(e.target.value)}
              >
                {venue.packages.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {inr(p.priceFrom)}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1 text-sm font-semibold">
              Guests
              <input
                type="number"
                min={10}
                className="field font-normal"
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value))}
              />
            </label>
            <label className="block space-y-1 text-sm font-semibold">
              Event type
              <select
                className="field font-normal"
                value={eventType}
                onChange={(e) => setEventType(e.target.value as EventType)}
              >
                {venue.eventTypes.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              className="btn-primary w-full"
              disabled={unavailable}
              onClick={continueBook}
            >
              Continue to book
            </button>
            <button
              type="button"
              className="btn-secondary w-full"
              onClick={() => toggleShortlist(venue.id)}
            >
              {shortlisted ? "Remove from shortlist" : "Shortlist (max 3)"}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}

export function VenueDetailClient({ venueId }: { venueId: string }) {
  const venue = getVenue(venueId);
  if (!venue) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-3xl">Venue not found</h1>
        <Link href="/find" className="btn-primary mt-6 inline-flex">
          Back to Find
        </Link>
      </div>
    );
  }

  return (
    <Suspense fallback={<div className="p-10 text-center text-muted">Loading…</div>}>
      <VenueBookingPanel venueId={venueId} />
    </Suspense>
  );
}
