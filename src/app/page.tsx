import Link from "next/link";

export default function HomePage() {
  return (
    <div>
      <section className="relative min-h-[88vh] overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(120deg, rgba(15,36,34,0.72), rgba(26,74,68,0.45)), linear-gradient(160deg, #0f2422 0%, #1a4a44 40%, #d4a574 120%)",
          }}
          aria-hidden
        />
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 30%, #fff6 0 1px, transparent 1px), radial-gradient(circle at 80% 60%, #fff4 0 1px, transparent 1px)",
            backgroundSize: "48px 48px, 64px 64px",
          }}
          aria-hidden
        />
        <div className="relative mx-auto flex min-h-[88vh] max-w-6xl flex-col justify-end px-4 pb-16 pt-24 sm:px-6 sm:pb-20">
          <p className="animate-rise font-display text-5xl text-cream sm:text-7xl md:text-8xl">
            VenueAI
          </p>
          <h1 className="animate-rise-delay-1 mt-4 max-w-xl font-display text-2xl leading-snug text-cream sm:text-3xl">
            Find the right space for your event
          </h1>
          <p className="animate-rise-delay-2 mt-3 max-w-lg text-base text-cream/80 sm:text-lg">
            AI matches budget, place, occasion, and guest count — then helps you book, park, and plan.
          </p>
          <div className="animate-rise-delay-3 mt-8">
            <Link
              href="/find"
              className="btn-primary !bg-sand !text-ink !border-sand hover:!bg-sand-soft"
            >
              Start with your event brief
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="font-display text-3xl text-teal">How it works</h2>
        <p className="mt-2 max-w-2xl text-muted">
          One path from brief to booked event — recommendations you can explain, availability you can trust.
        </p>
        <ol className="mt-8 grid gap-6 sm:grid-cols-3">
          {[
            {
              n: "01",
              t: "Brief",
              d: "Share budget, location, event type, and guest count.",
            },
            {
              n: "02",
              t: "Match",
              d: "See ranked venues like The Grand Ballroom or The Skyline Rooftop — with why they fit.",
            },
            {
              n: "03",
              t: "Book & plan",
              d: "Reserve with a deposit, add vendors, generate budget, timeline, invites, and parking tips.",
            },
          ].map((s) => (
            <li key={s.n} className="border-t border-ink/15 pt-4">
              <p className="text-sm font-semibold text-sand">{s.n}</p>
              <h3 className="mt-2 font-display text-2xl">{s.t}</h3>
              <p className="mt-2 text-sm text-muted">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
