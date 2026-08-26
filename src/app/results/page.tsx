import Link from "next/link";
import { VenueCard } from "@/components/VenueCard";
import { decodeBrief, defaultBrief, encodeBrief, recommendVenues } from "@/lib/recommend";

export default async function ResultsPage({
  searchParams,
}: {
  searchParams: Promise<{ brief?: string }>;
}) {
  const params = await searchParams;
  const brief = decodeBrief(params.brief ?? null) ?? defaultBrief;
  const results = recommendVenues(brief);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl text-teal sm:text-4xl">Your matches</h1>
          <p className="mt-2 text-sm text-muted sm:text-base">
            {brief.eventType} · {brief.guestCount} guests · ₹
            {brief.budgetMin.toLocaleString("en-IN")}–₹
            {brief.budgetMax.toLocaleString("en-IN")} · {brief.location || "Any area"}
          </p>
        </div>
        <Link href={`/find`} className="btn-secondary !py-2 text-sm">
          Edit brief
        </Link>
      </div>

      {results.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-ink/20 bg-white/50 p-8 text-center">
          <p className="font-display text-2xl">No venues matched those hard filters</p>
          <p className="mt-2 text-muted">Try expanding budget, radius, or flexible dates.</p>
          <Link href="/find" className="btn-primary mt-6 inline-flex">
            Adjust criteria
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {results.map((item, i) => (
            <VenueCard key={item.venue.id} item={item} index={i} />
          ))}
        </div>
      )}

      <p className="mt-8 text-xs text-muted">
        Tip: Wedding + ~150 guests often surfaces <strong>The Grand Ballroom</strong>. Corporate + ~80
        guests + AV favors <strong>The Skyline Rooftop</strong>.{" "}
        <Link
          className="underline"
          href={`/results?brief=${encodeBrief({
            ...brief,
            eventType: "corporate",
            guestCount: 80,
            budgetMin: 150000,
            budgetMax: 400000,
            mustHaves: ["AV"],
            location: "BKC",
          })}`}
        >
          Run corporate sample
        </Link>
        .
      </p>
    </div>
  );
}
