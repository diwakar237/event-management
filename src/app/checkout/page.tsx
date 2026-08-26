"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { getVendor, getVenue, VENDOR_CATEGORY_LABEL } from "@/lib/data";
import { formatDate, inr } from "@/lib/format";
import { defaultBrief } from "@/lib/recommend";
import { useAppState } from "@/lib/store";
import type { EventType } from "@/lib/types";

function CheckoutInner() {
  const params = useSearchParams();
  const router = useRouter();
  const { createBooking } = useAppState();

  const venueId = params.get("venueId") ?? "";
  const packageId = params.get("packageId") ?? "";
  const date = params.get("date") ?? defaultBrief.date;
  const guests = Number(params.get("guests") ?? 150);
  const eventType = (params.get("eventType") ?? "wedding") as EventType;
  const vendorIds = (params.get("vendors") ?? "").split(",").filter(Boolean);

  const venue = getVenue(venueId);
  const pkg = venue?.packages.find((p) => p.id === packageId) ?? venue?.packages[0];

  const [seconds, setSeconds] = useState(15 * 60);
  const [eventName, setEventName] = useState(
    eventType === "wedding" ? "Priya & Arjun Wedding" : "Q4 Leadership Evening",
  );
  const [cardName, setCardName] = useState("");
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, []);

  const pricing = useMemo(() => {
    if (!pkg) return null;
    const vendorTotal = vendorIds.reduce((sum, id) => {
      const v = getVendor(id);
      if (!v) return sum;
      if (v.category === "caterer") return sum + v.priceFrom * guests;
      return sum + v.priceFrom;
    }, 0);
    const subtotal = pkg.priceFrom + vendorTotal;
    const platformFee = Math.round(subtotal * 0.05);
    const tax = Math.round((subtotal + platformFee) * 0.18);
    const total = subtotal + platformFee + tax;
    const deposit = Math.round(total * (pkg.depositPct / 100));
    return { vendorTotal, subtotal, platformFee, tax, total, deposit };
  }, [pkg, vendorIds, guests]);

  if (!venue || !pkg || !pricing) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="font-display text-3xl">Checkout unavailable</h1>
        <Link href="/find" className="btn-primary mt-6 inline-flex">
          Start over
        </Link>
      </div>
    );
  }

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");
  const urgent = seconds < 120;

  function pay(e: React.FormEvent) {
    e.preventDefault();
    if (seconds === 0) {
      setError("Hold expired. Return to the venue and start again.");
      return;
    }
    if (!cardName.trim()) {
      setError("Enter the name on the card to simulate payment.");
      return;
    }
    setPaying(true);
    setError("");
    const booking = createBooking({
      venueId: venue!.id,
      packageId: pkg!.id,
      eventDate: date,
      guestCount: guests,
      eventType,
      eventName: eventName.trim() || `${venue!.name} event`,
      vendorIds,
      brief: {
        ...defaultBrief,
        eventType,
        guestCount: guests,
        budgetMin: Math.round(pricing!.total * 0.7),
        budgetMax: Math.round(pricing!.total * 1.2),
        location: venue!.area,
        dateMode: "exact",
        date,
        mustHaves: [],
      },
    });
    router.push(`/confirmation/${booking.id}`);
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl text-teal sm:text-4xl">Checkout</h1>
          <p className="mt-1 text-muted">
            {venue.name} · {formatDate(date)} · {guests} guests
          </p>
        </div>
        <p className={`text-sm font-semibold ${urgent ? "hold-urgent text-danger" : "text-muted"}`}>
          Soft hold expires in {mm}:{ss}
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <section className="space-y-4 rounded-2xl border border-ink/10 bg-white/70 p-5">
          <h2 className="font-display text-xl">Order summary</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <span>{pkg.name}</span>
              <span>{inr(pkg.priceFrom)}</span>
            </div>
            {vendorIds.map((id) => {
              const v = getVendor(id);
              if (!v) return null;
              const line =
                v.category === "caterer" ? v.priceFrom * guests : v.priceFrom;
              return (
                <div key={id} className="flex justify-between gap-4 text-muted">
                  <span>
                    {v.name} ({VENDOR_CATEGORY_LABEL[v.category]})
                  </span>
                  <span>{inr(line)}</span>
                </div>
              );
            })}
            <div className="flex justify-between gap-4 border-t border-ink/10 pt-2">
              <span>Platform fee (5%)</span>
              <span>{inr(pricing.platformFee)}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span>Tax (18% GST demo)</span>
              <span>{inr(pricing.tax)}</span>
            </div>
            <div className="flex justify-between gap-4 font-semibold">
              <span>Total</span>
              <span>{inr(pricing.total)}</span>
            </div>
            <div className="flex justify-between gap-4 text-teal">
              <span>Deposit due today ({pkg.depositPct}%)</span>
              <span>{inr(pricing.deposit)}</span>
            </div>
            <div className="flex justify-between gap-4 text-muted">
              <span>Balance later</span>
              <span>{inr(pricing.total - pricing.deposit)}</span>
            </div>
          </div>
        </section>

        <form
          onSubmit={pay}
          className="space-y-4 rounded-2xl border border-ink/10 bg-white/70 p-5"
        >
          <h2 className="font-display text-xl">Pay deposit</h2>
          <p className="text-sm text-muted">
            Demo checkout — no real card is charged. Card fields are simulated for UX.
          </p>
          <label className="block space-y-1 text-sm font-semibold">
            Event name
            <input
              className="field font-normal"
              value={eventName}
              onChange={(e) => setEventName(e.target.value)}
            />
          </label>
          <label className="block space-y-1 text-sm font-semibold">
            Name on card
            <input
              className="field font-normal"
              value={cardName}
              onChange={(e) => setCardName(e.target.value)}
              placeholder="As on card"
              required
            />
          </label>
          <label className="block space-y-1 text-sm font-semibold">
            Card number
            <input
              className="field font-normal"
              placeholder="4242 4242 4242 4242"
              defaultValue="4242 4242 4242 4242"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1 text-sm font-semibold">
              Expiry
              <input className="field font-normal" placeholder="12/28" defaultValue="12/28" />
            </label>
            <label className="block space-y-1 text-sm font-semibold">
              CVC
              <input className="field font-normal" placeholder="123" defaultValue="123" />
            </label>
          </div>
          {error ? <p className="text-sm text-danger">{error}</p> : null}
          <button type="submit" className="btn-primary w-full" disabled={paying || seconds === 0}>
            {paying ? "Confirming…" : `Pay deposit ${inr(pricing.deposit)}`}
          </button>
          <p className="text-xs text-muted">
            By paying you agree to the venue cancellation policy shown on the venue page.
          </p>
        </form>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-muted">Loading checkout…</div>}>
      <CheckoutInner />
    </Suspense>
  );
}
