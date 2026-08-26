export type EventType =
  | "wedding"
  | "corporate"
  | "birthday"
  | "conference"
  | "fundraiser"
  | "gala";

export type VendorCategory =
  | "caterer"
  | "decorator"
  | "photographer"
  | "planner";

export type OccupancyBucket = "Low" | "Moderate" | "High" | "Full";

export type ParkingSource = "live" | "estimated";

export interface ParkingLot {
  id: string;
  name: string;
  walkMinutes: number;
  source: ParkingSource;
  liveFreePct?: number;
  predictedBucket: OccupancyBucket;
  arriveByHint: string;
}

export interface VenuePackage {
  id: string;
  name: string;
  priceFrom: number;
  includes: string[];
  depositPct: number;
}

export interface Venue {
  id: string;
  name: string;
  tagline: string;
  area: string;
  city: string;
  eventTypes: EventType[];
  seatedCapacity: number;
  standingCapacity: number;
  amenities: string[];
  styleTags: string[];
  rating: number;
  reviewCount: number;
  priceFrom: number;
  imageGradient: string;
  description: string;
  packages: VenuePackage[];
  unavailableDates: string[];
  parking: ParkingLot[];
  lat: number;
  lng: number;
}

export interface Vendor {
  id: string;
  name: string;
  category: VendorCategory;
  priceFrom: number;
  rating: number;
  serviceAreas: string[];
  guestCapacityMax: number;
  eventTypes: EventType[];
  blurb: string;
  portfolioColors: string[];
}

export interface EventBrief {
  eventType: EventType;
  guestCount: number;
  budgetMin: number;
  budgetMax: number;
  location: string;
  radiusKm: number;
  dateMode: "exact" | "flexible";
  date: string;
  flexibleWeeks: number;
  mustHaves: string[];
}

export interface RankedVenue {
  venue: Venue;
  score: number;
  reasons: string[];
}

export type BookingStatus = "confirmed" | "cancelled";

export interface Booking {
  id: string;
  confirmationCode: string;
  venueId: string;
  packageId: string;
  eventDate: string;
  guestCount: number;
  eventType: EventType;
  eventName: string;
  subtotal: number;
  platformFee: number;
  tax: number;
  depositPaid: number;
  balanceDue: number;
  vendorIds: string[];
  status: BookingStatus;
  createdAt: string;
  brief: EventBrief;
}

export interface BudgetLine {
  id: string;
  category: string;
  planned: number;
  actual: number;
  notes: string;
}

export interface TimelineMilestone {
  id: string;
  label: string;
  dueDate: string;
  status: "todo" | "done";
  owner: string;
}

export type RsvpStatus = "pending" | "yes" | "no" | "maybe";

export interface Guest {
  id: string;
  name: string;
  email: string;
  dietary: string;
  rsvp: RsvpStatus;
  plusOne: boolean;
}

export interface Invitation {
  title: string;
  message: string;
  template: "classic" | "modern" | "corporate";
  showParking: boolean;
  allowPlusOnes: boolean;
  token: string;
}

export interface EventPlan {
  bookingId: string;
  budget: BudgetLine[];
  timeline: TimelineMilestone[];
  guests: Guest[];
  invitation: Invitation;
}
