import type { ParkingLot } from "@/lib/types";

export function ParkingModule({
  lots,
  compact = false,
}: {
  lots: ParkingLot[];
  compact?: boolean;
}) {
  if (!lots.length) return null;

  return (
    <section className={compact ? "space-y-2" : "space-y-3"}>
      {!compact && (
        <div>
          <h3 className="font-display text-xl">Smart parking</h3>
          <p className="text-sm text-muted">
            Live feeds where available; otherwise AI occupancy estimates for your arrival window.
          </p>
        </div>
      )}
      <ul className="space-y-2">
        {lots.map((lot) => (
          <li
            key={lot.id}
            className="rounded-xl border border-ink/10 bg-white/60 px-3 py-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold">{lot.name}</p>
              <span
                className={`chip ${lot.source === "live" ? "" : "chip-sand"}`}
                title={
                  lot.source === "live"
                    ? "Sensor / partner live feed"
                    : "Model estimate — not a live sensor"
                }
              >
                {lot.source === "live" ? "Live" : "Estimated"}
              </span>
            </div>
            <p className="mt-1 text-sm text-muted">
              {lot.walkMinutes} min walk
              {lot.source === "live" && lot.liveFreePct != null
                ? ` · ${lot.liveFreePct}% free now`
                : null}
              {" · "}
              Predicted at event start: <strong className="text-ink">{lot.predictedBucket}</strong>
            </p>
            <p className="text-xs text-muted">{lot.arriveByHint}</p>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted">
        Predictions are guidance, not guarantees. Prefer Live lots when arriving in peak windows.
      </p>
    </section>
  );
}
