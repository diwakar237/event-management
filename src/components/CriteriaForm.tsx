"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { EVENT_TYPES, MUST_HAVES } from "@/lib/data";
import { defaultBrief, encodeBrief } from "@/lib/recommend";
import type { EventBrief, EventType } from "@/lib/types";

export function CriteriaForm({ initial }: { initial?: Partial<EventBrief> }) {
  const router = useRouter();
  const [brief, setBrief] = useState<EventBrief>({ ...defaultBrief, ...initial });

  function update<K extends keyof EventBrief>(key: K, value: EventBrief[K]) {
    setBrief((b) => ({ ...b, [key]: value }));
  }

  function toggleMust(m: string) {
    setBrief((b) => ({
      ...b,
      mustHaves: b.mustHaves.includes(m)
        ? b.mustHaves.filter((x) => x !== m)
        : [...b.mustHaves, m],
    }));
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    router.push(`/results?brief=${encodeBrief(brief)}`);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5 rounded-2xl border border-ink/10 bg-white/75 p-5 shadow-[0_16px_40px_-28px_rgba(15,36,34,0.5)] sm:p-7">
      <div>
        <h1 className="font-display text-3xl text-teal sm:text-4xl">Tell us about your event</h1>
        <p className="mt-2 text-muted">
          We&apos;ll rank venues by budget, location, event type, and guest count — with clear reasons.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1.5 text-sm font-semibold">
          Event type
          <select
            className="field font-normal"
            value={brief.eventType}
            onChange={(e) => update("eventType", e.target.value as EventType)}
          >
            {EVENT_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1.5 text-sm font-semibold">
          Guest count
          <input
            type="number"
            min={10}
            className="field font-normal"
            value={brief.guestCount}
            onChange={(e) => update("guestCount", Number(e.target.value))}
            required
          />
        </label>

        <label className="block space-y-1.5 text-sm font-semibold">
          Budget min (₹)
          <input
            type="number"
            className="field font-normal"
            value={brief.budgetMin}
            onChange={(e) => update("budgetMin", Number(e.target.value))}
            required
          />
        </label>

        <label className="block space-y-1.5 text-sm font-semibold">
          Budget max (₹)
          <input
            type="number"
            className="field font-normal"
            value={brief.budgetMax}
            onChange={(e) => update("budgetMax", Number(e.target.value))}
            required
          />
        </label>

        <label className="block space-y-1.5 text-sm font-semibold sm:col-span-2">
          Location
          <input
            className="field font-normal"
            placeholder="City or area — e.g. Mumbai, BKC, Downtown"
            value={brief.location}
            onChange={(e) => update("location", e.target.value)}
            required
          />
        </label>

        <fieldset className="sm:col-span-2">
          <legend className="text-sm font-semibold">Date</legend>
          <div className="mt-2 flex flex-wrap gap-4 text-sm">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                checked={brief.dateMode === "exact"}
                onChange={() => update("dateMode", "exact")}
              />
              Exact
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                checked={brief.dateMode === "flexible"}
                onChange={() => update("dateMode", "flexible")}
              />
              Flexible ±
              <input
                type="number"
                min={1}
                max={8}
                className="field !w-16 !py-1 font-normal"
                value={brief.flexibleWeeks}
                onChange={(e) => update("flexibleWeeks", Number(e.target.value))}
                disabled={brief.dateMode !== "flexible"}
              />
              weeks
            </label>
          </div>
          <input
            type="date"
            className="field mt-2 max-w-xs font-normal"
            value={brief.date}
            onChange={(e) => update("date", e.target.value)}
            required
          />
        </fieldset>
      </div>

      <fieldset>
        <legend className="text-sm font-semibold">Must-haves</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {MUST_HAVES.map((m) => {
            const on = brief.mustHaves.includes(m);
            return (
              <button
                key={m}
                type="button"
                onClick={() => toggleMust(m)}
                className={`rounded-full border px-3 py-1.5 text-sm font-semibold transition ${
                  on
                    ? "border-teal bg-teal text-cream"
                    : "border-ink/15 bg-white text-muted hover:border-teal/40"
                }`}
              >
                {m}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="flex flex-wrap gap-3 pt-2">
        <button type="submit" className="btn-primary">
          See recommendations
        </button>
        <button
          type="button"
          className="btn-secondary"
          onClick={() =>
            setBrief({
              ...defaultBrief,
              eventType: "corporate",
              guestCount: 80,
              budgetMin: 150000,
              budgetMax: 400000,
              mustHaves: ["AV", "Outdoor"],
              location: "Bandra Kurla Complex",
            })
          }
        >
          Try corporate · 80 guests
        </button>
      </div>
    </form>
  );
}
