import Link from "next/link";
import { inr } from "@/lib/format";
import { primaryParkingLabel } from "@/lib/parking";
import type { RankedVenue } from "@/lib/types";

export function VenueCard({
  item,
  index = 0,
}: {
  item: RankedVenue;
  index?: number;
}) {
  const { venue, reasons, score } = item;
  const delay =
    index === 0
      ? "animate-rise"
      : index === 1
        ? "animate-rise-delay-1"
        : index === 2
          ? "animate-rise-delay-2"
          : "animate-rise-delay-3";

  return (
    <article
      className={`overflow-hidden rounded-2xl border border-ink/10 bg-white/70 shadow-[0_10px_30px_-18px_rgba(15,36,34,0.45)] ${delay}`}
    >
      <div
        className="relative h-40 w-full"
        style={{ background: venue.imageGradient }}
        aria-hidden
      >
        <div className="absolute inset-0 bg-gradient-to-t from-ink/50 to-transparent" />
        <p className="absolute bottom-3 left-4 font-display text-xl text-cream">{venue.name}</p>
      </div>
      <div className="space-y-3 p-4">
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
          <span>
            ★ {venue.rating} ({venue.reviewCount})
          </span>
          <span>·</span>
          <span>Seats {venue.seatedCapacity}</span>
          <span>·</span>
          <span>From {inr(venue.priceFrom)}</span>
        </div>
        <p className="text-sm text-muted">{venue.area}</p>
        <div className="flex flex-wrap gap-2">
          {reasons.map((r) => (
            <span key={r} className="chip">
              {r}
            </span>
          ))}
        </div>
        <p className="text-xs text-muted">
          Match {(score * 100).toFixed(0)}% · Parking: {primaryParkingLabel(venue, venue.seatedCapacity)}
        </p>
        <div className="flex gap-2 pt-1">
          <Link href={`/venues/${venue.id}`} className="btn-primary !py-2 text-sm">
            View
          </Link>
          <Link
            href={`/venues/${venue.id}?book=1`}
            className="btn-secondary !py-2 text-sm"
          >
            Check dates
          </Link>
        </div>
      </div>
    </article>
  );
}
