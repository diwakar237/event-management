# VenueAI — Information Architecture & Wireframe Outline

**Product:** VenueAI MVP  
**Version:** 1.0  
**Date:** August 26, 2026  
**Related:** [VenueAI_Project_Proposal.md](./VenueAI_Project_Proposal.md), [VenueAI_MVP_PRD.md](./VenueAI_MVP_PRD.md)

This document defines site map, navigation, primary user flows, and low-fidelity wireframe structures for design & engineering. It is not visual design; it specifies layout zones, components, and content priority.

---

## 1. Site map

```
Marketing
├── Home
├── How it works
├── For venues
├── For vendors
└── Trust / Help / Legal

Host app (authenticated)
├── Find a venue (criteria → results)
├── Venue detail (PDP)
├── Compare (≤3)
├── Checkout / Booking
├── My events
│   ├── Event overview
│   ├── Budget
│   ├── Timeline
│   ├── Invitations
│   ├── Guests / RSVP
│   ├── Vendors
│   └── Parking card
├── Vendors directory
├── Messages
└── Account / Security

Venue portal
├── Dashboard
├── Calendar / Availability
├── Spaces & packages
├── Bookings & inquiries
├── Messages
└── Settings / Payouts

Vendor portal
├── Dashboard
├── Profile & portfolio
├── Services & pricing
├── Leads / jobs
├── Messages
└── Settings

Admin
├── Approvals (venues/vendors)
├── Users
├── Bookings / GMV
├── Content flags / disputes
└── Feature flags
```

---

## 2. Global navigation

### 2.1 Marketing / logged-out

`Logo (VenueAI)` · Find a venue · How it works · For partners · **Log in** · **Get started**

### 2.2 Host (logged-in)

`Logo` · **Find** · My events · Vendors · Messages · Account avatar

### 2.3 Venue / Vendor portals

Role switcher if multi-role · Portal-specific primary nav · Account

**Rule:** Host “Find” is never buried; it is the default post-login landing if no active event, else “My events.”

---

## 3. Primary user flows

### Flow A — Recommend & book (wedding example)

```
Home / Find
  → Criteria form (budget, location, wedding, 150 guests, dates)
  → Results: ranked list includes “The Grand Ballroom”
  → Venue PDP (availability, parking, vendors)
  → Select date + package
  → Optional vendor attach
  → Checkout (breakdown + deposit)
  → Confirmation
  → My event: Budget / Timeline / Invite CTAs
```

### Flow B — Corporate rooftop

```
Criteria (corporate, 80 guests, AV, skyline)
  → “The Skyline Rooftop” in top results
  → Slot pick → catering vendor suggestion
  → Pay / invoice path
  → Invite attendees + parking card
```

### Flow C — Venue accepts inquiry

```
Host custom quote → Venue inbox
  → Venue sends quote
  → Host pays deposit
  → Both calendars update
```

### Flow D — RSVP

```
Host designs invite → Send / copy link
  → Guest opens public page → RSVP
  → Host guest list updates
```

---

## 4. Wireframe outlines (by screen)

Legend: `[ ]` interactive · `---` section · `*` primary CTA

---

### 4.1 Home (marketing + entry)

**Job:** Brand + one path into criteria.

```
┌──────────────────────────────────────────────────────────┐
│ Logo     Find    How it works    Partners    Log in  CTA │
├──────────────────────────────────────────────────────────┤
│                                                          │
│   VENUEAI                                                │
│   Find the right space for your event                    │
│   AI matches budget, place, occasion, and guest count.   │
│                                                          │
│   [ Start with your event brief ]*                       │
│                                                          │
│   ============ full-bleed venue atmosphere image ======  │
│                                                          │
├──────────────────────────────────────────────────────────┤
│ How it works (3 steps: Brief → Match → Book & plan)      │
│ Example matches: Grand Ballroom · Skyline Rooftop        │
└──────────────────────────────────────────────────────────┘
```

**Notes:** First viewport = brand, one headline, one sentence, one CTA, one dominant image. No stat strips or card grids in the hero.

---

### 4.2 Event criteria (Find)

**Job:** Capture structured inputs for recommendation.

```
┌──────────────────────────────────────────────────────────┐
│ Find a venue                                             │
│ Tell us about your event                                 │
├──────────────────────────────────────────────────────────┤
│ Event type     [ Wedding ▼ ]                             │
│ Guest count    [ 150 ]                                   │
│ Budget         [ min ] – [ max ]   currency              │
│ Location       [ City / area ]  radius [ 10 km ▼ ]       │
│ Date           ( ) Exact  (•) Flexible ± [ 2 ] weeks     │
│                [ date picker ]                           │
│ Must-haves     [ ] Indoor  [ ] Outdoor  [ ] AV           │
│                [ ] Accessible  [ ] In-house catering     │
│                                                          │
│                              [ See recommendations ]*    │
└──────────────────────────────────────────────────────────┘
```

**Mobile:** Single column; sticky primary CTA.

---

### 4.3 Recommendation results

**Job:** Ranked venues with explanations.

```
┌──────────────────────────────────────────────────────────┐
│ Your matches · Wedding · 150 guests · Budget band · Area │
│ [ Edit brief ]     Sort [ Best match ▼ ]                 │
├────────────────────────────┬─────────────────────────────┤
│ Filters (left / sheet)     │ Results                     │
│ Capacity, price, amenities │                             │
│                            │ ┌─────────────────────────┐ │
│                            │ │ The Grand Ballroom      │ │
│                            │ │ ★ 4.8 · Seats 180       │ │
│                            │ │ From $X · Available Sat │ │
│                            │ │ Why: Fits seated ·      │ │
│                            │ │ Within budget · Wedding │ │
│                            │ │ Parking: High after 5pm │ │
│                            │ │ [ View ] [ Shortlist ]  │ │
│                            │ └─────────────────────────┘ │
│                            │ … more cards …              │
└────────────────────────────┴─────────────────────────────┘
```

**Empty state:** Relax filters / expand radius / flexible dates suggestions.

---

### 4.4 Venue PDP (product detail)

**Job:** Decide fit; check availability; see parking & vendors.

```
┌──────────────────────────────────────────────────────────┐
│ Gallery (full-width media strip)                         │
│ The Grand Ballroom                         [ Shortlist ] │
│ Wedding · Gala · Downtown                                │
│ Seated 180 · Standing 250 · ★ 4.8 (42)                   │
├───────────────────────┬──────────────────────────────────┤
│ Overview              │ Booking panel (sticky)           │
│ Amenities             │ Date [    ]                      │
│ Packages              │ Package [ Classic Wedding ▼ ]    │
│ Policies              │ Guests 150                       │
│ Map                   │ Subtotal …                       │
│                       │ [ Check availability ]           │
│ Parking               │ [ Continue to book ]*            │
│  Lot A · 4 min walk   │                                  │
│  Status: Live 62%     │                                  │
│  Predicted @ 6pm: High│                                  │
│  Arrive by 5:15       │                                  │
│                       │                                  │
│ Suggested vendors     │                                  │
│  Decorator · Photo …  │                                  │
│ Reviews               │                                  │
└───────────────────────┴──────────────────────────────────┘
```

**Corporate variant:** Swap package defaults; emphasize AV; example venue *The Skyline Rooftop*.

---

### 4.5 Availability calendar (embedded / modal)

```
┌────────────────────────────────────┐
│ November                  ‹ ›      │
│ Su Mo Tu We Th Fr Sa               │
│          1  2  3  4  5             │
│  6  7  8 [9] 10 11 12              │
│ …                                  │
│ Legend: available / busy / hold    │
│ Selected: Sat 9 · Evening slot     │
│ [ Use this date ]*                 │
└────────────────────────────────────┘
```

---

### 4.6 Checkout

**Job:** Transparent pay; soft hold timer.

```
┌──────────────────────────────────────────────────────────┐
│ Checkout · Hold expires in 14:32                         │
├────────────────────────────┬─────────────────────────────┤
│ Venue + date + package     │ Pay deposit                 │
│ Optional vendors           │ Card fields (PSP iframe)    │
│                            │                             │
│ Price breakdown            │ [ Pay $Deposit ]*           │
│  Venue ………                 │                             │
│  Vendors ………               │ Policies link               │
│  Platform fee ………          │                             │
│  Tax ………                   │                             │
│  Deposit due today ………     │                             │
│  Balance due later ………     │                             │
└────────────────────────────┴─────────────────────────────┘
```

---

### 4.7 Booking confirmation

```
┌──────────────────────────────────────────────────────────┐
│ You're booked · The Grand Ballroom                       │
│ Confirmation # · Calendar download · Receipt             │
│                                                          │
│ Next: complete your event                                │
│ [ Generate budget ] [ Build timeline ]                   │
│ [ Create invitation ] [ Add vendors ] [ Parking for      │
│   guests ]                                               │
└──────────────────────────────────────────────────────────┘
```

---

### 4.8 My event — overview

**Job:** Single hub for one event (not a multi-widget dashboard wall).

```
┌──────────────────────────────────────────────────────────┐
│ My events / Priya & Arjun Wedding                        │
│ Venue: The Grand Ballroom · Sat Nov 14 · 150 guests      │
├──────────────────────────────────────────────────────────┤
│ Secondary nav: Overview | Budget | Timeline | Invites |  │
│ Guests | Vendors | Parking | Messages                    │
├──────────────────────────────────────────────────────────┤
│ Status: Confirmed · Deposit paid                         │
│ Checklist: Budget ✓  Timeline ○  Invites ○  Guests ○     │
│ Parking snapshot: Predicted High @ 6pm — share with guests│
└──────────────────────────────────────────────────────────┘
```

---

### 4.9 Budget generator

```
┌──────────────────────────────────────────────────────────┐
│ Budget · Auto-generated from your brief + booking        │
│ Total: $Z   Contingency 10%                              │
│ [ Regenerate ] [ Export PDF ] [ Export CSV ]             │
├──────────────────────────────────────────────────────────┤
│ Category          Planned    Actual    Notes             │
│ Venue             …          …                           │
│ Catering          …          …                           │
│ Décor             …          …                           │
│ Photography       …          …                           │
│ Planner           …          …                           │
│ Parking / valet   …          …                           │
│ Contingency       …                                      │
│ [ + Add line ]                                           │
└──────────────────────────────────────────────────────────┘
```

---

### 4.10 Timeline generator

```
┌──────────────────────────────────────────────────────────┐
│ Timeline · Event date Nov 14                             │
│ [ Regenerate from playbook ]                             │
├──────────────────────────────────────────────────────────┤
│ ○ Week -12  Book remaining vendors                       │
│ ○ Week -8   Décor concept / tasting                      │
│ ○ Week -4   Send invitations                             │
│ ○ Week -2   RSVP cutoff · final headcount to caterer     │
│ ○ Week -1   Confirm load-in & parking note               │
│ ○ Day 0     Event                                        │
│ Each row: due date [edit] · owner · status               │
└──────────────────────────────────────────────────────────┘
```

---

### 4.11 Invitation builder

```
┌──────────────────────────────────────────────────────────┐
│ Invitation                                               │
│ Template thumbs: Classic | Modern | Corporate            │
├───────────────────┬──────────────────────────────────────┤
│ Fields            │ Live preview                         │
│ Title             │                                      │
│ Host names        │   You're invited                     │
│ Message           │   …                                  │
│ Location (locked  │   The Grand Ballroom                 │
│  if linked)       │   Parking tip: arrive by 5:15        │
│ Show parking [✓]  │                                      │
│ Plus-ones  [✓]    │                                      │
│                   │                                      │
│ [ Send emails ]*  [ Copy link ]                          │
└───────────────────┴──────────────────────────────────────┘
```

---

### 4.12 Guest list & RSVP

```
┌──────────────────────────────────────────────────────────┐
│ Guests · Yes 82 · No 11 · Maybe 9 · Pending 48           │
│ [ Add guest ] [ Import CSV ] [ Message Yes’s ]           │
├──────────────────────────────────────────────────────────┤
│ Name     Email      Dietary    RSVP     Plus-one         │
│ …                                                        │
└──────────────────────────────────────────────────────────┘
```

**Public RSVP page (recipient):** Event summary · Parking tip · RSVP controls · Confirm — no account wall.

---

### 4.13 Vendors directory & attach

```
┌──────────────────────────────────────────────────────────┐
│ Vendors · Category [ Photographer ▼ ]                    │
│ Matched to: Wedding · 150 · near Grand Ballroom          │
├──────────────────────────────────────────────────────────┤
│ Card: name · price from · portfolio thumb · rating       │
│ Why matched · [ View ] [ Attach to event ]*              │
└──────────────────────────────────────────────────────────┘
```

---

### 4.14 Parking detail (module)

```
┌──────────────────────────────────────────────────────────┐
│ Parking near The Grand Ballroom                          │
│ Map with pins                                            │
│ Lot A · Live 62% free · Predicted High at event start    │
│ Lot B · Estimated · Moderate                             │
│ [ Add parking card to invitation ]                       │
│ Disclaimer: Predictions are estimates…                   │
└──────────────────────────────────────────────────────────┘
```

---

### 4.15 Venue portal — calendar

```
┌──────────────────────────────────────────────────────────┐
│ Calendar · Space [ Grand Hall ▼ ]                        │
│ Week/Month toggle · [ Block dates ]                      │
│ Grid with bookings / holds / buffers                     │
│ Side panel: inquiry details · [ Quote ] [ Decline ]      │
└──────────────────────────────────────────────────────────┘
```

---

### 4.16 Vendor portal — leads

```
┌──────────────────────────────────────────────────────────┐
│ Leads                                                    │
│ New: Wedding · Nov 14 · Grand Ballroom · 150 · Budget…   │
│ [ Message host ] [ Propose package ]                     │
└──────────────────────────────────────────────────────────┘
```

---

### 4.17 Compare venues

```
┌──────────────────────────────────────────────────────────┐
│ Compare (max 3)                                          │
│          Ballroom     Skyline Rooftop    Venue C         │
│ Capacity   180          100               …              │
│ From $     …            …                 …              │
│ Event fit  Wedding      Corporate         …              │
│ Parking    High eve     Moderate          …              │
│ Amenities  …            AV ★              …              │
│          [ Book ]      [ Book ]                          │
└──────────────────────────────────────────────────────────┘
```

---

## 5. Component inventory (MVP UI kit)

| Component | Used on |
|-----------|---------|
| Criteria form | Find |
| Recommendation card | Results |
| Explanation chips | Results, PDP, vendors |
| Availability calendar | PDP, portal |
| Sticky booking panel | PDP |
| Price breakdown | Checkout |
| Hold timer | Checkout |
| Parking badge / module | PDP, event, invite |
| Checklist | Event overview |
| Editable table | Budget, guests |
| Milestone list | Timeline |
| Invite preview | Invitations |
| Message thread | Messages |
| Empty / error / loading states | Global |

---

## 6. Responsive behavior

| Breakpoint | Behavior |
|------------|----------|
| ≥1200px | Filters sidebar + results; sticky booking panel |
| 768–1199px | Filters collapsible; booking panel top-right or bottom sheet trigger |
| &lt;768px | Single column; bottom sheets for filters & booking; PSP fields full width |

Touch targets ≥44px; forms one primary CTA visible without horizontal scroll.

---

## 7. Motion (intentional, minimal)

1. **Results:** staggered fade-in of recommendation cards after brief submit (confidence, not noise).  
2. **Hold timer:** subtle pulse only in last 2 minutes.  
3. **Confirmation:** short success transition into “Next: complete your event” checklist.

No decorative particle/glow effects.

---

## 8. Design tokens (direction for UI)

Align with proposal UX rules; avoid purple-default AI clichés and cream/terracotta tropes.

| Token | Direction |
|-------|-----------|
| Brand | Deep teal / ink (`--brand`) + warm sand highlight (`--accent`) on soft gradient atmosphere |
| Type | Distinctive display + readable body (not Inter/Roboto/Arial defaults) |
| Surfaces | Layered gradient / light texture; avoid flat gray-only app chrome |
| Radius | Modest (8–12px); not pill-heavy |
| Elevation | One subtle shadow level; prefer borders/spacing |

Exact palette locked in design freeze (PRD M1).

---

## 9. Accessibility checklist (wireframe-level)

- Visible focus rings on all controls  
- Calendar operable by keyboard  
- Live vs Estimated parking not color-only  
- Form errors announced / associated with fields  
- RSVP page usable without account, with clear labels  
- Alt text required for venue gallery

---

## 10. Prototype priority order

Build clickable prototype in this order:

1. Criteria → Results (Grand Ballroom / Skyline Rooftop) → PDP  
2. Availability → Checkout → Confirmation  
3. Event hub → Budget / Timeline / Invite / Guests  
4. Vendor attach + Parking module  
5. Venue calendar inquiry path  

---

## 11. Handoff notes for engineering

- Soft hold: client shows timer; server is source of truth.  
- Recommendation explanations: API returns `reasons: string[]` per venue.  
- Parking: API returns `source: live | estimated` and `occupancy_bucket`.  
- Guest RSVP: public tokenized routes, rate-limited.  
- Compare: client-side from shortlist IDs; max 3 enforced.

---

*End of IA & Wireframe Outline — VenueAI MVP v1.0*
