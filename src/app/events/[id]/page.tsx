"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, use, useMemo, useState } from "react";
import { ParkingModule } from "@/components/ParkingModule";
import { getVendor, getVenue, VENDOR_CATEGORY_LABEL, vendors } from "@/lib/data";
import { formatDate, inr } from "@/lib/format";
import { parkingSummary } from "@/lib/parking";
import { matchVendors, useAppState } from "@/lib/store";

const TABS = [
  "overview",
  "budget",
  "timeline",
  "invites",
  "guests",
  "vendors",
  "parking",
] as const;

type Tab = (typeof TABS)[number];

function EventHubInner({ id }: { id: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = (searchParams.get("tab") as Tab) || "overview";
  const tab = TABS.includes(tabParam) ? tabParam : "overview";

  const {
    bookings,
    getPlan,
    hydrated,
    updateBudgetActual,
    toggleMilestone,
    addGuest,
    importGuests,
    updateInvitation,
    attachVendor,
  } = useAppState();

  const booking = bookings.find((b) => b.id === id);
  const plan = getPlan(id);
  const venue = booking ? getVenue(booking.venueId) : undefined;

  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [copied, setCopied] = useState(false);

  const lots = useMemo(
    () => (venue && booking ? parkingSummary(venue, booking.guestCount) : []),
    [venue, booking],
  );

  const suggestedVendors = useMemo(() => {
    if (!booking || !venue) return [];
    return matchVendors({
      eventType: booking.eventType,
      guestCount: booking.guestCount,
      area: venue.area,
    }).filter((v) => !booking.vendorIds.includes(v.id));
  }, [booking, venue]);

  if (!hydrated) {
    return <div className="p-10 text-center text-muted">Loading event…</div>;
  }

  if (!booking || !plan || !venue) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="font-display text-3xl">Event not found</h1>
        <Link href="/events" className="btn-primary mt-6 inline-flex">
          My events
        </Link>
      </div>
    );
  }

  function setTab(next: Tab) {
    router.replace(`/events/${id}?tab=${next}`);
  }

  const rsvpCounts = {
    yes: plan.guests.filter((g) => g.rsvp === "yes").length,
    no: plan.guests.filter((g) => g.rsvp === "no").length,
    maybe: plan.guests.filter((g) => g.rsvp === "maybe").length,
    pending: plan.guests.filter((g) => g.rsvp === "pending").length,
  };

  const budgetTotal = plan.budget.reduce((s, l) => s + l.planned, 0);
  const inviteUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/invite/${plan.invitation.token}`
      : `/invite/${plan.invitation.token}`;

  const checklist = [
    { label: "Budget", done: plan.budget.length > 0, tab: "budget" as Tab },
    {
      label: "Timeline",
      done: plan.timeline.some((m) => m.status === "done"),
      tab: "timeline" as Tab,
    },
    { label: "Invites", done: plan.invitation.message.length > 10, tab: "invites" as Tab },
    { label: "Guests", done: plan.guests.length > 0, tab: "guests" as Tab },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <p className="text-sm text-muted">
        <Link href="/events" className="underline-offset-2 hover:underline">
          My events
        </Link>{" "}
        / {booking.eventName}
      </p>
      <h1 className="mt-2 font-display text-3xl text-teal sm:text-4xl">{booking.eventName}</h1>
      <p className="mt-1 text-muted">
        {venue.name} · {formatDate(booking.eventDate)} · {booking.guestCount} guests ·{" "}
        {booking.status}
      </p>

      <nav className="mt-6 flex gap-1 overflow-x-auto border-b border-ink/10 pb-px">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`shrink-0 rounded-t-lg px-3 py-2 text-sm font-semibold capitalize ${
              tab === t ? "bg-mist text-teal" : "text-muted hover:text-ink"
            }`}
          >
            {t}
          </button>
        ))}
      </nav>

      <div className="mt-6">
        {tab === "overview" && (
          <section className="space-y-6">
            <div className="rounded-2xl border border-ink/10 bg-white/70 p-5">
              <p className="text-sm text-muted">Status</p>
              <p className="font-semibold text-live">
                Confirmed · Deposit paid {inr(booking.depositPaid)}
              </p>
              <p className="mt-2 text-sm text-muted">Code {booking.confirmationCode}</p>
            </div>
            <div>
              <h2 className="font-display text-xl">Checklist</h2>
              <ul className="mt-3 space-y-2">
                {checklist.map((c) => (
                  <li key={c.label}>
                    <button
                      type="button"
                      onClick={() => setTab(c.tab)}
                      className="flex w-full items-center justify-between rounded-xl border border-ink/10 bg-white/60 px-4 py-3 text-left"
                    >
                      <span>
                        {c.done ? "✓" : "○"} {c.label}
                      </span>
                      <span className="text-sm text-teal">Open</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-ink/10 bg-white/70 p-5">
              <p className="font-semibold">Parking snapshot</p>
              <p className="mt-1 text-sm text-muted">
                {lots[0]
                  ? `Predicted ${lots[0].predictedBucket} at event start — share with guests`
                  : "No parking data"}
              </p>
              <button
                type="button"
                className="btn-secondary mt-3 !py-2 text-sm"
                onClick={() => setTab("parking")}
              >
                View parking
              </button>
            </div>
          </section>
        )}

        {tab === "budget" && (
          <section>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl">Budget</h2>
                <p className="text-muted">
                  Auto-generated from your booking · Total planned {inr(budgetTotal)}
                </p>
              </div>
            </div>
            <div className="mt-4 overflow-x-auto rounded-2xl border border-ink/10 bg-white/70">
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-ink/10 text-muted">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Category</th>
                    <th className="px-4 py-3 font-semibold">Planned</th>
                    <th className="px-4 py-3 font-semibold">Actual</th>
                    <th className="px-4 py-3 font-semibold">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {plan.budget.map((line) => (
                    <tr key={line.id} className="border-b border-ink/5">
                      <td className="px-4 py-3 font-medium">{line.category}</td>
                      <td className="px-4 py-3">{inr(line.planned)}</td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          className="field !py-1.5 font-normal"
                          value={line.actual}
                          onChange={(e) =>
                            updateBudgetActual(booking.id, line.id, Number(e.target.value))
                          }
                        />
                      </td>
                      <td className="px-4 py-3 text-muted">{line.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {tab === "timeline" && (
          <section>
            <h2 className="font-display text-2xl">Timeline</h2>
            <p className="text-muted">Playbook for a {booking.eventType} leading to event day.</p>
            <ul className="mt-4 space-y-2">
              {plan.timeline.map((m) => (
                <li
                  key={m.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink/10 bg-white/70 px-4 py-3"
                >
                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={m.status === "done"}
                      onChange={() => toggleMilestone(booking.id, m.id)}
                    />
                    <span className={m.status === "done" ? "text-muted line-through" : ""}>
                      {m.label}
                    </span>
                  </label>
                  <span className="text-sm text-muted">
                    {formatDate(m.dueDate)} · {m.owner}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {tab === "invites" && (
          <section className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-3 rounded-2xl border border-ink/10 bg-white/70 p-5">
              <h2 className="font-display text-2xl">Invitation</h2>
              <label className="block space-y-1 text-sm font-semibold">
                Template
                <select
                  className="field font-normal"
                  value={plan.invitation.template}
                  onChange={(e) =>
                    updateInvitation(booking.id, {
                      template: e.target.value as "classic" | "modern" | "corporate",
                    })
                  }
                >
                  <option value="classic">Classic</option>
                  <option value="modern">Modern</option>
                  <option value="corporate">Corporate</option>
                </select>
              </label>
              <label className="block space-y-1 text-sm font-semibold">
                Title
                <input
                  className="field font-normal"
                  value={plan.invitation.title}
                  onChange={(e) => updateInvitation(booking.id, { title: e.target.value })}
                />
              </label>
              <label className="block space-y-1 text-sm font-semibold">
                Message
                <textarea
                  className="field min-h-28 font-normal"
                  value={plan.invitation.message}
                  onChange={(e) => updateInvitation(booking.id, { message: e.target.value })}
                />
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={plan.invitation.showParking}
                  onChange={(e) =>
                    updateInvitation(booking.id, { showParking: e.target.checked })
                  }
                />
                Show parking tip
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={plan.invitation.allowPlusOnes}
                  onChange={(e) =>
                    updateInvitation(booking.id, { allowPlusOnes: e.target.checked })
                  }
                />
                Allow plus-ones
              </label>
              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  className="btn-primary !py-2 text-sm"
                  onClick={async () => {
                    await navigator.clipboard.writeText(inviteUrl);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                >
                  {copied ? "Copied!" : "Copy invite link"}
                </button>
                <Link
                  href={`/invite/${plan.invitation.token}`}
                  className="btn-secondary !py-2 text-sm"
                  target="_blank"
                >
                  Preview
                </Link>
              </div>
            </div>
            <div
              className={`rounded-2xl border border-ink/10 p-6 ${
                plan.invitation.template === "corporate"
                  ? "bg-ink text-cream"
                  : plan.invitation.template === "modern"
                    ? "bg-mist"
                    : "bg-cream"
              }`}
            >
              <p className="text-xs uppercase tracking-wide opacity-70">Preview</p>
              <h3 className="mt-3 font-display text-3xl">{plan.invitation.title}</h3>
              <p className="mt-3 whitespace-pre-wrap opacity-90">{plan.invitation.message}</p>
              <p className="mt-4 text-sm opacity-80">
                {venue.name} · {formatDate(booking.eventDate)}
              </p>
              {plan.invitation.showParking && lots[0] ? (
                <p className="mt-3 text-sm opacity-80">
                  Parking tip: {lots[0].arriveByHint} (predicted {lots[0].predictedBucket})
                </p>
              ) : null}
            </div>
          </section>
        )}

        {tab === "guests" && (
          <section>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl">Guests</h2>
                <p className="text-sm text-muted">
                  Yes {rsvpCounts.yes} · No {rsvpCounts.no} · Maybe {rsvpCounts.maybe} · Pending{" "}
                  {rsvpCounts.pending}
                </p>
              </div>
              <button
                type="button"
                className="btn-secondary !py-2 text-sm"
                onClick={() =>
                  importGuests(booking.id, [
                    {
                      name: "Asha Mehta",
                      email: "asha@example.com",
                      dietary: "Vegetarian",
                      rsvp: "pending",
                      plusOne: false,
                    },
                    {
                      name: "Rohan Shah",
                      email: "rohan@example.com",
                      dietary: "",
                      rsvp: "pending",
                      plusOne: true,
                    },
                  ])
                }
              >
                Import sample CSV rows
              </button>
            </div>

            <form
              className="mt-4 grid gap-3 rounded-2xl border border-ink/10 bg-white/70 p-4 sm:grid-cols-[1fr_1fr_auto]"
              onSubmit={(e) => {
                e.preventDefault();
                if (!guestName || !guestEmail) return;
                addGuest(booking.id, {
                  name: guestName,
                  email: guestEmail,
                  dietary: "",
                  rsvp: "pending",
                  plusOne: false,
                });
                setGuestName("");
                setGuestEmail("");
              }}
            >
              <input
                className="field"
                placeholder="Name"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                required
              />
              <input
                type="email"
                className="field"
                placeholder="Email"
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                required
              />
              <button type="submit" className="btn-primary !py-2">
                Add guest
              </button>
            </form>

            <ul className="mt-4 space-y-2">
              {plan.guests.map((g) => (
                <li
                  key={g.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-ink/10 bg-white/60 px-4 py-3 text-sm"
                >
                  <span>
                    <strong>{g.name}</strong> · {g.email}
                    {g.dietary ? ` · ${g.dietary}` : ""}
                    {g.plusOne ? " · +1" : ""}
                  </span>
                  <span className="chip capitalize">{g.rsvp}</span>
                </li>
              ))}
              {plan.guests.length === 0 ? (
                <p className="text-muted">No guests yet — add manually or import samples.</p>
              ) : null}
            </ul>
          </section>
        )}

        {tab === "vendors" && (
          <section className="space-y-6">
            <div>
              <h2 className="font-display text-2xl">Attached vendors</h2>
              {booking.vendorIds.length === 0 ? (
                <p className="mt-2 text-muted">None yet — attach from suggestions below.</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {booking.vendorIds.map((vid) => {
                    const v = getVendor(vid);
                    if (!v) return null;
                    return (
                      <li
                        key={vid}
                        className="rounded-xl border border-ink/10 bg-white/70 px-4 py-3"
                      >
                        <p className="font-semibold">{v.name}</p>
                        <p className="text-sm text-muted">
                          {VENDOR_CATEGORY_LABEL[v.category]} · ★ {v.rating}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
            <div>
              <h3 className="font-display text-xl">Suggested</h3>
              <ul className="mt-3 space-y-2">
                {(suggestedVendors.length ? suggestedVendors : vendors.slice(0, 3)).map((v) => (
                  <li
                    key={v.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink/10 bg-white/70 px-4 py-3"
                  >
                    <div>
                      <p className="font-semibold">{v.name}</p>
                      <p className="text-sm text-muted">
                        {VENDOR_CATEGORY_LABEL[v.category]} · {v.blurb}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="btn-secondary !py-2 text-sm"
                      onClick={() => attachVendor(booking.id, v.id)}
                      disabled={booking.vendorIds.includes(v.id)}
                    >
                      {booking.vendorIds.includes(v.id) ? "Attached" : "Attach"}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {tab === "parking" && (
          <section>
            <ParkingModule lots={lots} />
            <button
              type="button"
              className="btn-primary mt-4"
              onClick={() => {
                updateInvitation(booking.id, { showParking: true });
                setTab("invites");
              }}
            >
              Add parking card to invitation
            </button>
          </section>
        )}
      </div>
    </div>
  );
}

export default function EventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <Suspense fallback={<div className="p-10 text-center text-muted">Loading event…</div>}>
      <EventHubInner id={id} />
    </Suspense>
  );
}
