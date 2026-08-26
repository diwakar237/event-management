"use client";

import { useMemo, useState } from "react";
import { VENDOR_CATEGORY_LABEL, vendors } from "@/lib/data";
import { inr } from "@/lib/format";
import type { VendorCategory } from "@/lib/types";

const CATEGORIES: { value: "" | VendorCategory; label: string }[] = [
  { value: "", label: "All" },
  { value: "caterer", label: "Caterers" },
  { value: "decorator", label: "Decorators" },
  { value: "photographer", label: "Photographers" },
  { value: "planner", label: "Planners" },
];

export default function VendorsPage() {
  const [category, setCategory] = useState<"" | VendorCategory>("");

  const list = useMemo(
    () => (category ? vendors.filter((v) => v.category === category) : vendors),
    [category],
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl text-teal sm:text-4xl">Vendors</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Caterers, decorators, photographers, and planners — attach them from a venue page or your
        event hub after booking.
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c.label}
            type="button"
            onClick={() => setCategory(c.value)}
            className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${
              category === c.value
                ? "border-teal bg-teal text-cream"
                : "border-ink/15 bg-white text-muted"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {list.map((v) => (
          <li key={v.id} className="overflow-hidden rounded-2xl border border-ink/10 bg-white/70">
            <div
              className="h-20"
              style={{
                background: `linear-gradient(120deg, ${v.portfolioColors.join(",")})`,
              }}
            />
            <div className="p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-sand">
                {VENDOR_CATEGORY_LABEL[v.category]}
              </p>
              <h2 className="mt-1 font-display text-2xl">{v.name}</h2>
              <p className="mt-2 text-sm text-muted">{v.blurb}</p>
              <p className="mt-3 text-sm">
                From{" "}
                {v.category === "caterer" ? `${inr(v.priceFrom)}/guest` : inr(v.priceFrom)} · ★{" "}
                {v.rating} · up to {v.guestCapacityMax} guests
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
