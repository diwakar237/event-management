# VenueAI Web MVP

AI-powered event venue discovery, booking, vendor attach, smart parking, and planning suite.

## Run

```bash
cd venueai-web
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Demo path

1. **Home** → Start with your event brief  
2. **Find** — Wedding · 150 guests · Mumbai budget band → recommendations include **The Grand Ballroom**  
3. Or use **Try corporate · 80 guests** → **The Skyline Rooftop**  
4. Open venue → check availability / parking / attach vendors → **Continue to book**  
5. Checkout (demo card) → confirmation → **Event hub** (budget, timeline, invites, guests, parking)

Bookings persist in `localStorage` on this browser.

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS v4  
- Client-side recommendation ranker, parking heuristic, budget/timeline generators  
- No backend required for the MVP demo
