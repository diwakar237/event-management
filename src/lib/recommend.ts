import type { EventBrief, RankedVenue, Venue } from "./types";
import { venues } from "./data";

function capacityFit(venue: Venue, guests: number): number {
  if (guests > venue.seatedCapacity && guests > venue.standingCapacity) return -1;
  const seatedRatio = guests / venue.seatedCapacity;
  if (seatedRatio <= 1 && seatedRatio >= 0.45) return 1;
  if (guests <= venue.standingCapacity) return 0.75;
  return 0.4;
}

function budgetFit(venue: Venue, brief: EventBrief): number {
  if (venue.priceFrom > brief.budgetMax) return -1;
  if (venue.priceFrom < brief.budgetMin * 0.5) return 0.55;
  const mid = (brief.budgetMin + brief.budgetMax) / 2;
  const delta = Math.abs(venue.priceFrom - mid) / mid;
  return Math.max(0, 1 - delta);
}

function locationFit(venue: Venue, location: string): number {
  const q = location.trim().toLowerCase();
  if (!q) return 0.7;
  if (venue.city.toLowerCase().includes(q)) return 1;
  if (venue.area.toLowerCase().includes(q)) return 1;
  if (q.includes("mumbai") || q.includes("bandra") || q.includes("downtown")) return 0.85;
  return 0.5;
}

function amenityFit(venue: Venue, mustHaves: string[]): number {
  if (!mustHaves.length) return 0.8;
  const hit = mustHaves.filter((m) => venue.amenities.includes(m)).length;
  return hit / mustHaves.length;
}

function availabilityBonus(venue: Venue, brief: EventBrief): number {
  if (brief.dateMode === "exact" && brief.date) {
    return venue.unavailableDates.includes(brief.date) ? -1 : 1;
  }
  return 0.85;
}

export function recommendVenues(brief: EventBrief): RankedVenue[] {
  const ranked: RankedVenue[] = [];

  for (const venue of venues) {
    if (!venue.eventTypes.includes(brief.eventType)) continue;

    const cap = capacityFit(venue, brief.guestCount);
    const bud = budgetFit(venue, brief);
    const loc = locationFit(venue, brief.location);
    const am = amenityFit(venue, brief.mustHaves);
    const avail = availabilityBonus(venue, brief);

    if (cap < 0 || bud < 0 || avail < 0) continue;

    const typeAffinity = venue.eventTypes[0] === brief.eventType ? 1 : 0.85;
    const rating = venue.rating / 5;

    const score =
      0.28 * bud +
      0.24 * cap +
      0.16 * typeAffinity +
      0.12 * rating +
      0.12 * loc +
      0.08 * am;

    const reasons: string[] = [];
    if (brief.guestCount <= venue.seatedCapacity) {
      reasons.push(`Fits ${brief.guestCount} seated (up to ${venue.seatedCapacity})`);
    } else {
      reasons.push(`Standing capacity ${venue.standingCapacity} covers your headcount`);
    }
    if (venue.priceFrom <= brief.budgetMax) {
      reasons.push(`From ₹${venue.priceFrom.toLocaleString("en-IN")} — within budget`);
    }
    reasons.push(`Strong ${brief.eventType} fit`);
    if (venue.rating >= 4.7) reasons.push(`Highly rated (${venue.rating}★)`);
    if (avail === 1 && brief.date) reasons.push("Available on your date");

    ranked.push({ venue, score, reasons: reasons.slice(0, 3) });
  }

  return ranked.sort((a, b) => b.score - a.score);
}

export function encodeBrief(brief: EventBrief): string {
  return encodeURIComponent(JSON.stringify(brief));
}

export function decodeBrief(raw: string | null): EventBrief | null {
  if (!raw) return null;
  try {
    return JSON.parse(decodeURIComponent(raw)) as EventBrief;
  } catch {
    return null;
  }
}

export const defaultBrief: EventBrief = {
  eventType: "wedding",
  guestCount: 150,
  budgetMin: 400000,
  budgetMax: 900000,
  location: "Mumbai",
  radiusKm: 15,
  dateMode: "flexible",
  date: "2026-11-14",
  flexibleWeeks: 2,
  mustHaves: ["Indoor"],
};
