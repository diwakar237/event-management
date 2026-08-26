import type { BudgetLine, EventBrief, EventType, Vendor, Venue } from "./types";

const BASE_BY_TYPE: Record<EventType, number> = {
  wedding: 2200,
  corporate: 1600,
  birthday: 1400,
  conference: 1200,
  fundraiser: 1500,
  gala: 2000,
};

export function generateBudget(
  brief: EventBrief,
  venue: Venue,
  packagePrice: number,
  selectedVendors: Vendor[],
): BudgetLine[] {
  const perGuest = BASE_BY_TYPE[brief.eventType];
  const catering = selectedVendors.find((v) => v.category === "caterer");
  const decorator = selectedVendors.find((v) => v.category === "decorator");
  const photo = selectedVendors.find((v) => v.category === "photographer");
  const planner = selectedVendors.find((v) => v.category === "planner");

  const cateringPlanned = catering
    ? catering.priceFrom * brief.guestCount
    : perGuest * brief.guestCount * 0.55;
  const decorPlanned = decorator?.priceFrom ?? Math.round(packagePrice * 0.18);
  const photoPlanned = photo?.priceFrom ?? 75000;
  const plannerPlanned = planner?.priceFrom ?? Math.round(packagePrice * 0.12);
  const parking = Math.round(brief.guestCount * 40);
  const subtotal =
    packagePrice + cateringPlanned + decorPlanned + photoPlanned + plannerPlanned + parking;
  const contingency = Math.round(subtotal * 0.1);

  return [
    { id: "venue", category: "Venue", planned: packagePrice, actual: packagePrice, notes: venue.name },
    { id: "catering", category: "Catering / F&B", planned: cateringPlanned, actual: 0, notes: catering?.name ?? "Estimate" },
    { id: "decor", category: "Décor / florals", planned: decorPlanned, actual: 0, notes: decorator?.name ?? "Estimate" },
    { id: "photo", category: "Photography / video", planned: photoPlanned, actual: 0, notes: photo?.name ?? "Estimate" },
    { id: "planner", category: "Planner", planned: plannerPlanned, actual: 0, notes: planner?.name ?? "Optional" },
    { id: "parking", category: "Parking / valet", planned: parking, actual: 0, notes: "Guest guidance" },
    { id: "contingency", category: "Contingency (10%)", planned: contingency, actual: 0, notes: "Buffer" },
  ];
}
