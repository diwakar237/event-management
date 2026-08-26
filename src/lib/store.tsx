"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { generateBudget } from "./budget";
import { getVendor, getVenue, vendors } from "./data";
import { confirmationCode, uid } from "./format";
import { generateTimeline } from "./timeline";
import type {
  Booking,
  EventBrief,
  EventPlan,
  Guest,
  Invitation,
  RsvpStatus,
} from "./types";

const STORAGE_KEY = "venueai-state-v1";

interface Persisted {
  bookings: Booking[];
  plans: Record<string, EventPlan>;
  shortlist: string[];
}

interface AppStateValue {
  bookings: Booking[];
  plans: Record<string, EventPlan>;
  shortlist: string[];
  hydrated: boolean;
  toggleShortlist: (venueId: string) => void;
  createBooking: (input: {
    venueId: string;
    packageId: string;
    eventDate: string;
    guestCount: number;
    eventType: EventBrief["eventType"];
    eventName: string;
    vendorIds: string[];
    brief: EventBrief;
  }) => Booking;
  getPlan: (bookingId: string) => EventPlan | undefined;
  updateBudgetActual: (bookingId: string, lineId: string, actual: number) => void;
  toggleMilestone: (bookingId: string, milestoneId: string) => void;
  addGuest: (bookingId: string, guest: Omit<Guest, "id">) => void;
  importGuests: (bookingId: string, rows: Omit<Guest, "id">[]) => void;
  updateInvitation: (bookingId: string, patch: Partial<Invitation>) => void;
  attachVendor: (bookingId: string, vendorId: string) => void;
  submitRsvp: (token: string, payload: { name: string; email: string; rsvp: RsvpStatus; plusOne: boolean }) => boolean;
  findBookingByInviteToken: (token: string) => Booking | undefined;
}

const AppStateContext = createContext<AppStateValue | null>(null);

function emptyInvite(): Invitation {
  return {
    title: "You're invited",
    message: "We would love for you to celebrate with us.",
    template: "classic",
    showParking: true,
    allowPlusOnes: true,
    token: uid("inv"),
  };
}

function buildPlan(booking: Booking): EventPlan {
  const venue = getVenue(booking.venueId)!;
  const pkg = venue.packages.find((p) => p.id === booking.packageId)!;
  const selected = booking.vendorIds.map((id) => getVendor(id)!).filter(Boolean);
  return {
    bookingId: booking.id,
    budget: generateBudget(booking.brief, venue, pkg.priceFrom, selected),
    timeline: generateTimeline(booking.eventDate, booking.eventType),
    guests: [],
    invitation: {
      ...emptyInvite(),
      title:
        booking.eventType === "corporate"
          ? `${booking.eventName}`
          : `You're invited — ${booking.eventName}`,
      template: booking.eventType === "corporate" ? "corporate" : "classic",
    },
  };
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [plans, setPlans] = useState<Record<string, EventPlan>>({});
  const [shortlist, setShortlist] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Persisted;
        setBookings(parsed.bookings ?? []);
        setPlans(parsed.plans ?? {});
        setShortlist(parsed.shortlist ?? []);
      }
    } catch {
      /* ignore */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const payload: Persisted = { bookings, plans, shortlist };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }, [bookings, plans, shortlist, hydrated]);

  const toggleShortlist = useCallback((venueId: string) => {
    setShortlist((prev) =>
      prev.includes(venueId) ? prev.filter((id) => id !== venueId) : [...prev, venueId].slice(0, 3),
    );
  }, []);

  const createBooking: AppStateValue["createBooking"] = useCallback((input) => {
    const venue = getVenue(input.venueId);
    if (!venue) throw new Error("Venue not found");
    const pkg = venue.packages.find((p) => p.id === input.packageId);
    if (!pkg) throw new Error("Package not found");

    const vendorTotal = input.vendorIds.reduce((sum, id) => {
      const v = getVendor(id);
      if (!v) return sum;
      if (v.category === "caterer") return sum + v.priceFrom * input.guestCount;
      return sum + v.priceFrom;
    }, 0);

    const subtotal = pkg.priceFrom + vendorTotal;
    const platformFee = Math.round(subtotal * 0.05);
    const tax = Math.round((subtotal + platformFee) * 0.18);
    const total = subtotal + platformFee + tax;
    const depositPaid = Math.round(total * (pkg.depositPct / 100));

    const booking: Booking = {
      id: uid("bk"),
      confirmationCode: confirmationCode(),
      venueId: input.venueId,
      packageId: input.packageId,
      eventDate: input.eventDate,
      guestCount: input.guestCount,
      eventType: input.eventType,
      eventName: input.eventName,
      subtotal,
      platformFee,
      tax,
      depositPaid,
      balanceDue: total - depositPaid,
      vendorIds: input.vendorIds,
      status: "confirmed",
      createdAt: new Date().toISOString(),
      brief: input.brief,
    };

    const plan = buildPlan(booking);
    setBookings((b) => [booking, ...b]);
    setPlans((p) => ({ ...p, [booking.id]: plan }));
    return booking;
  }, []);

  const getPlan = useCallback((bookingId: string) => plans[bookingId], [plans]);

  const updateBudgetActual = useCallback((bookingId: string, lineId: string, actual: number) => {
    setPlans((prev) => {
      const plan = prev[bookingId];
      if (!plan) return prev;
      return {
        ...prev,
        [bookingId]: {
          ...plan,
          budget: plan.budget.map((l) => (l.id === lineId ? { ...l, actual } : l)),
        },
      };
    });
  }, []);

  const toggleMilestone = useCallback((bookingId: string, milestoneId: string) => {
    setPlans((prev) => {
      const plan = prev[bookingId];
      if (!plan) return prev;
      return {
        ...prev,
        [bookingId]: {
          ...plan,
          timeline: plan.timeline.map((m) =>
            m.id === milestoneId
              ? { ...m, status: m.status === "done" ? "todo" : "done" }
              : m,
          ),
        },
      };
    });
  }, []);

  const addGuest = useCallback((bookingId: string, guest: Omit<Guest, "id">) => {
    setPlans((prev) => {
      const plan = prev[bookingId];
      if (!plan) return prev;
      return {
        ...prev,
        [bookingId]: {
          ...plan,
          guests: [...plan.guests, { ...guest, id: uid("g") }],
        },
      };
    });
  }, []);

  const importGuests = useCallback((bookingId: string, rows: Omit<Guest, "id">[]) => {
    setPlans((prev) => {
      const plan = prev[bookingId];
      if (!plan) return prev;
      return {
        ...prev,
        [bookingId]: {
          ...plan,
          guests: [...plan.guests, ...rows.map((r) => ({ ...r, id: uid("g") }))],
        },
      };
    });
  }, []);

  const updateInvitation = useCallback((bookingId: string, patch: Partial<Invitation>) => {
    setPlans((prev) => {
      const plan = prev[bookingId];
      if (!plan) return prev;
      return {
        ...prev,
        [bookingId]: { ...plan, invitation: { ...plan.invitation, ...patch } },
      };
    });
  }, []);

  const attachVendor = useCallback((bookingId: string, vendorId: string) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId && !b.vendorIds.includes(vendorId)
          ? { ...b, vendorIds: [...b.vendorIds, vendorId] }
          : b,
      ),
    );
    setPlans((prev) => {
      const plan = prev[bookingId];
      const booking = bookings.find((b) => b.id === bookingId);
      if (!plan || !booking) return prev;
      const venue = getVenue(booking.venueId)!;
      const pkg = venue.packages.find((p) => p.id === booking.packageId)!;
      const ids = booking.vendorIds.includes(vendorId)
        ? booking.vendorIds
        : [...booking.vendorIds, vendorId];
      const selected = ids.map((id) => getVendor(id)!).filter(Boolean);
      return {
        ...prev,
        [bookingId]: {
          ...plan,
          budget: generateBudget(booking.brief, venue, pkg.priceFrom, selected),
        },
      };
    });
  }, [bookings]);

  const findBookingByInviteToken = useCallback(
    (token: string) => {
      const entry = Object.values(plans).find((p) => p.invitation.token === token);
      if (!entry) return undefined;
      return bookings.find((b) => b.id === entry.bookingId);
    },
    [bookings, plans],
  );

  const submitRsvp: AppStateValue["submitRsvp"] = useCallback(
    (token, payload) => {
      const planEntry = Object.entries(plans).find(([, p]) => p.invitation.token === token);
      if (!planEntry) return false;
      const [bookingId, plan] = planEntry;
      const existing = plan.guests.find(
        (g) => g.email.toLowerCase() === payload.email.toLowerCase(),
      );
      if (existing) {
        setPlans((prev) => ({
          ...prev,
          [bookingId]: {
            ...plan,
            guests: plan.guests.map((g) =>
              g.id === existing.id
                ? { ...g, name: payload.name, rsvp: payload.rsvp, plusOne: payload.plusOne }
                : g,
            ),
          },
        }));
      } else {
        addGuest(bookingId, {
          name: payload.name,
          email: payload.email,
          dietary: "",
          rsvp: payload.rsvp,
          plusOne: payload.plusOne,
        });
      }
      return true;
    },
    [plans, addGuest],
  );

  const value = useMemo(
    () => ({
      bookings,
      plans,
      shortlist,
      hydrated,
      toggleShortlist,
      createBooking,
      getPlan,
      updateBudgetActual,
      toggleMilestone,
      addGuest,
      importGuests,
      updateInvitation,
      attachVendor,
      submitRsvp,
      findBookingByInviteToken,
    }),
    [
      bookings,
      plans,
      shortlist,
      hydrated,
      toggleShortlist,
      createBooking,
      getPlan,
      updateBudgetActual,
      toggleMilestone,
      addGuest,
      importGuests,
      updateInvitation,
      attachVendor,
      submitRsvp,
      findBookingByInviteToken,
    ],
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error("useAppState must be used within AppStateProvider");
  return ctx;
}

export function matchVendors(opts: {
  eventType: EventBrief["eventType"];
  guestCount: number;
  area: string;
  category?: string;
}) {
  return vendors
    .filter((v) => {
      if (opts.category && v.category !== opts.category) return false;
      if (!v.eventTypes.includes(opts.eventType)) return false;
      if (v.guestCapacityMax < opts.guestCount) return false;
      return true;
    })
    .sort((a, b) => b.rating - a.rating);
}
