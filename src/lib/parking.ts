import type { OccupancyBucket, ParkingLot, Venue } from "./types";

/** Heuristic occupancy predictor — demo stand-in for ML v1 */
export function predictOccupancy(
  lot: ParkingLot,
  eventHour: number,
  guestCount: number,
  venueCapacity: number,
): OccupancyBucket {
  if (lot.source === "live" && lot.predictedBucket) {
    // Blend live free % with demand pressure
    const free = lot.liveFreePct ?? 50;
    const pressure = guestCount / Math.max(venueCapacity, 1);
    const eveningBoost = eventHour >= 17 ? 15 : 0;
    const fillScore = 100 - free + pressure * 40 + eveningBoost;
    if (fillScore >= 90) return "Full";
    if (fillScore >= 70) return "High";
    if (fillScore >= 40) return "Moderate";
    return "Low";
  }
  return lot.predictedBucket;
}

export function parkingSummary(venue: Venue, guestCount: number, eventHour = 18) {
  return venue.parking.map((lot) => ({
    ...lot,
    predictedBucket: predictOccupancy(lot, eventHour, guestCount, venue.seatedCapacity),
  }));
}

export function primaryParkingLabel(venue: Venue, guestCount: number): string {
  const lots = parkingSummary(venue, guestCount);
  if (!lots.length) return "Parking info coming soon";
  const top = lots[0];
  const tag = top.source === "live" ? "Live" : "Estimated";
  return `${tag} · ${top.predictedBucket} at event start`;
}
