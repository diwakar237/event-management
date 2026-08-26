# VenueAI — MVP Product Requirements Document (PRD)

**Product:** VenueAI  
**Document type:** PRD  
**Version:** 1.0  
**Status:** Draft for engineering & design kickoff  
**Date:** August 26, 2026  
**Owner:** Product Management  
**Related:** [VenueAI_Project_Proposal.md](./VenueAI_Project_Proposal.md), [VenueAI_IA_Wireframes.md](./VenueAI_IA_Wireframes.md)

---

## 1. Overview

### 1.1 Problem

Event hosts waste time across fragmented tools to find a venue that fits budget, location, event type, and guest count; confirm availability; book securely; hire vendors; and manage budgets, timelines, invitations, and guests. Parking near venues is opaque on event day.

### 1.2 Solution (MVP)

A web platform where hosts:

1. Enter event criteria and receive **ranked venue recommendations** (e.g., *The Grand Ballroom* for weddings, *The Skyline Rooftop* for corporate).  
2. View **near-real-time availability** and complete **secure online booking** with deposit.  
3. Attach **vendors** (caterer, decorator, photographer, planner).  
4. See **parking availability + AI occupancy prediction** for the venue.  
5. Generate and manage **budget, timeline, invitations, and guest list/RSVPs**.

Venue operators and vendors manage supply via dedicated portals.

### 1.3 Goals & success metrics (MVP pilot)

| Goal | Metric | Pilot target |
|------|--------|--------------|
| Useful matching | Recommendation CTR (click on top-5) | ≥ 35% |
| Booking conversion | Availability view → paid booking | ≥ 8% |
| Vendor attach | Bookings with ≥1 vendor lead/book | ≥ 25% |
| Planning adoption | Bookings with budget OR invite created | ≥ 40% |
| Parking utility | Parking module viewed on venue/booking | ≥ 50% of venue PDP views |
| Quality | Host CSAT post-booking | ≥ 4.2 / 5 |
| Supply health | Venue response to inquiry &lt; 4 business hours | ≥ 80% |

### 1.4 Non-goals (MVP)

- Native iOS/Android apps  
- Full PMS/channel-manager deep sync (manual calendar + CSV/iCal OK)  
- Table seating charts, day-of check-in apps  
- Dynamic yield pricing engine for venues  
- Public event ticketing  
- Multi-city launch (single beachhead metro)

---

## 2. Users & permissions

| Role | Capabilities |
|------|----------------|
| **Guest** | Browse marketing pages; limited search; cannot book |
| **Host** | Search, recommend, book, plan, invite, manage guests |
| **Venue admin** | Manage venue/spaces/packages/calendar; accept/decline; messaging |
| **Venue staff** | Calendar view; notes; limited edit (configurable) |
| **Vendor** | Profile, services, availability windows; respond to leads |
| **Platform admin** | Users, listings QA, disputes, feature flags, content |

---

## 3. Scope summary (P0)

| Epic | In MVP |
|------|--------|
| E1 Auth & profiles | Yes |
| E2 Venue catalog & search | Yes |
| E3 AI / hybrid recommendations | Yes (rules + ranker v1) |
| E4 Availability & booking | Yes |
| E5 Payments (deposit) | Yes |
| E6 Vendor marketplace (basic) | Yes |
| E7 Parking live + predict v1 | Yes |
| E8 Budget & timeline generators | Yes |
| E9 Invitations & guest/RSVP | Yes |
| E10 Messaging & notifications | Yes |
| E11 Reviews | Yes (post-event) |
| E12 Admin console | Yes (basic) |

---

## 4. Functional requirements & user stories

### Epic E1 — Authentication & profiles

| ID | User story | Acceptance criteria |
|----|------------|---------------------|
| E1-1 | As a host, I can sign up / log in with email+password or Google SSO so I can save searches and book. | Email verification required before booking; password reset works; session expires per policy; SSO links to one account. |
| E1-2 | As a host, I can complete a profile (name, phone, org optional). | Phone optional until booking; org field for corporate hosts. |
| E1-3 | As a venue/vendor, I can be invited or apply and get a role-scoped account. | Admin approves venue/vendor before public listing. |

### Epic E2 — Venue catalog & discovery

| ID | User story | Acceptance criteria |
|----|------------|---------------------|
| E2-1 | As a host, I can search venues by location, date, guest count, event type, budget. | Hard filters remove non-matching capacity/geo; budget filter uses package “from” price or venue min spend. |
| E2-2 | As a host, I can open a venue detail page with photos, amenities, capacity, packages, policies, map. | Seed examples include **The Grand Ballroom** and **The Skyline Rooftop** with distinct event-type tags. |
| E2-3 | As a host, I can compare up to 3 shortlisted venues. | Side-by-side: capacity, price band, amenities, parking badge, rating. |
| E2-4 | As a venue admin, I can CRUD venue, spaces, packages, photos, policies. | Required fields validated; unpublished venues not searchable. |

**Venue required fields:** name, address/geo, spaces (name, seated/standing capacity), amenities[], event_types[], photos (≥3), cancellation policy, packages (≥1) or custom quote flag.

### Epic E3 — Recommendations

| ID | User story | Acceptance criteria |
|----|------------|---------------------|
| E3-1 | As a host, I can submit an event brief (budget, location, type, guests, date or flexible range) and get ranked venues. | Results return within 2.5s p95; each card shows match reasons (e.g., “Fits 150 seated · Within budget · High wedding rating”). |
| E3-2 | As a host, I understand why a venue was recommended. | ≥1 explanation chip per result; no unexplained “AI score only.” |
| E3-3 | As the system, I exclude venues that fail hard constraints. | Over capacity, outside radius, blacked-out date, or budget max &lt; venue min → excluded (not just down-ranked). |

**Ranker v1 (deterministic + scored):**  
Score = w1·budget_fit + w2·capacity_fit + w3·event_type_affinity + w4·rating + w5·distance + w6·availability_bonus.  
Weights configurable via admin feature config. Learning loop (CTR/book) logged for v1.1; online learning not required for MVP.

### Epic E4 — Availability & booking

| ID | User story | Acceptance criteria |
|----|------------|---------------------|
| E4-1 | As a host, I can see available dates/slots for a space. | Calendar shows available / unavailable / on-hold; timezone = venue local. |
| E4-2 | As a host, I can start checkout and receive a soft hold (e.g., 15 min). | Concurrent users cannot double-commit same slot; hold expires and inventory releases. |
| E4-3 | As a host, I can book a package or request custom quote. | Package path: price known → deposit checkout. Custom quote: inquiry to venue → venue sends price → host pays. |
| E4-4 | As a venue admin, I can block dates, set buffers, accept/decline inquiries. | Buffer before/after events configurable per space. |
| E4-5 | As a host, I can view/manage bookings (upcoming, past, cancel per policy). | Cancellation applies policy; refund status visible. |

**Booking states:** `draft` → `held` → `pending_payment` → `confirmed` | `inquiry` → `quoted` → `confirmed` | `cancelled` | `completed`.

### Epic E5 — Payments & security

| ID | User story | Acceptance criteria |
|----|------------|---------------------|
| E5-1 | As a host, I can pay a deposit via card (PSP-hosted fields). | No raw card data on VenueAI servers; receipt emailed; booking confirms only after payment success webhook. |
| E5-2 | As a host, I see full price breakdown before pay. | Venue fee, vendor line items (if any), platform fee, taxes, deposit vs balance due. |
| E5-3 | As a host, I can enable MFA on my account. | TOTP or email OTP for accounts with booking value above threshold (config). |

### Epic E6 — Vendors

| ID | User story | Acceptance criteria |
|----|------------|---------------------|
| E6-1 | As a host, I can browse vendors filtered by category, price band, guest capacity, service area. | Categories: Caterer, Decorator, Photographer, Event Planner. |
| E6-2 | As a host, I can attach vendor(s) to a booking or shortlist and send a lead. | Lead includes event date, venue, guest count, budget remainder. |
| E6-3 | As a vendor, I can manage profile, portfolio, starting prices, categories. | Admin approval before public. |
| E6-4 | As a host, I see vendor suggestions matched to venue + event type. | On venue PDP and post-booking “Complete your event” module. |

**MVP commercial model:** lead notification + optional “book deposit” if vendor set fixed packages; full payout marketplace can be P1.

### Epic E7 — Parking

| ID | User story | Acceptance criteria |
|----|------------|---------------------|
| E7-1 | As a host, I see nearby parking assets on venue PDP and booking. | List/map of lots within configurable radius; walking distance estimate. |
| E7-2 | As a host, I see live availability when partner feed exists. | UI labels **Live** vs **Estimated**. |
| E7-3 | As a host, I see predicted occupancy for event start window. | Buckets: Low / Moderate / High / Full + recommended arrive-by; model version logged. |
| E7-4 | As a host, I can include a parking card on invitations. | Public invite page shows prediction for event time (no private host data). |

**Predict v1 inputs:** hour, DOW, historical occupancy (if any), local event density (VenueAI bookings nearby), venue capacity proxy.  
**Accuracy goal (pilot):** bucket accuracy ≥ 60% where live labels exist for evaluation.

### Epic E8 — Budget & timeline

| ID | User story | Acceptance criteria |
|----|------------|---------------------|
| E8-1 | As a host, I can generate a budget from event type, guests, city, venue package, selected vendors. | Editable line items; contingency default 10%; export CSV/PDF. |
| E8-2 | As a host, I can generate a planning timeline from event date. | Milestones include vendor booking, tasting/deposit, RSVP cutoff, final headcount, load-in; editable. |
| E8-3 | As a host, budget/timeline stay linked to the event/booking. | Creating booking from shortlist copies plan context. |

### Epic E9 — Invitations & guests

| ID | User story | Acceptance criteria |
|----|------------|---------------------|
| E9-1 | As a host, I can create a digital invitation from templates and send via email or shareable link. | Preview; custom title/message; event datetime/location from booking when linked. |
| E9-2 | As a guest (recipient), I can RSVP yes/no/maybe and add plus-one if allowed. | No account required for RSVP; spam-resistant tokens. |
| E9-3 | As a host, I can manage a guest list (manual add, CSV import). | Fields: name, email, phone optional, dietary tags, RSVP status. |
| E9-4 | As a host, I see RSVP summary counts. | Dashboard widget on event plan. |

### Epic E10 — Messaging & notifications

| ID | User story | Acceptance criteria |
|----|------------|---------------------|
| E10-1 | As a host/venue/vendor, I can message in-thread per booking/inquiry. | Email notify on new message; no PII in email body beyond need-to-know. |
| E10-2 | As a user, I receive emails for hold expiry, payment, confirmation, cancellation, RSVP digests. | Templates localized later; MVP English (+ one local language if beachhead requires). |

### Epic E11 — Reviews

| ID | User story | Acceptance criteria |
|----|------------|---------------------|
| E11-1 | As a host, after event date, I can rate venue (and booked vendors). | Only confirmed completed bookings; 1–5 stars + text; moderation queue for flagged content. |

### Epic E12 — Admin

| ID | User story | Acceptance criteria |
|----|------------|---------------------|
| E12-1 | As admin, I can approve venues/vendors, feature-flag modules, view bookings GMV, handle disputes. | Audit log for admin actions. |

---

## 5. UX principles (MVP)

1. **One primary job per screen** — search, recommend, book, or plan—not a cluttered dashboard-first landing.  
2. **Criteria → recommendations** is the hero host path.  
3. **Explain AI** — always show why a venue/vendor matched.  
4. **Honest parking** — Live vs Estimated never confused.  
5. **Price clarity** — no surprise fees at payment.  
6. **Mobile-responsive web** — booking completable on phone.

---

## 6. Content & seed data (demo)

Must ship with realistic seed inventory for demos/QA:

| Venue | Event fit | Notes |
|-------|-----------|--------|
| **The Grand Ballroom** | Wedding, gala | Seated ~180; mid/high packages; strong décor vendor density |
| **The Skyline Rooftop** | Corporate, networking | Capacity ~100; AV; evening slots; parking prediction demo |

Plus ≥20 additional venues and ≥40 vendors in beachhead city for search realism.

---

## 7. Analytics events (minimum)

`search_submitted`, `recommendation_impressed`, `recommendation_clicked`, `venue_pdp_viewed`, `availability_checked`, `hold_started`, `checkout_started`, `payment_succeeded`, `booking_confirmed`, `vendor_attached`, `vendor_lead_sent`, `parking_viewed`, `budget_generated`, `timeline_generated`, `invite_sent`, `rsvp_submitted`, `review_submitted`.

---

## 8. System requirements

### 8.1 Integrations (MVP)

| System | Purpose |
|--------|---------|
| Payment PSP (e.g. Stripe) | Deposits, webhooks, refunds |
| Email (e.g. SendGrid/SES) | Transactional + invites |
| Maps (e.g. Google/Mapbox) | Geocode, map, distance |
| Object storage | Venue/vendor media |
| (Optional) Parking API | Live occupancy |
| (Optional) Google/Microsoft calendar | Host confirmation holds |

### 8.2 NFRs

| Requirement | Target |
|-------------|--------|
| Uptime | 99.5% |
| Search p95 | &lt; 1.5s |
| Recommend p95 | &lt; 2.5s |
| Inventory | Atomic hold/confirm; no double booking |
| Security | TLS everywhere; encrypted PII at rest; RBAC; PCI via PSP |
| Accessibility | WCAG 2.2 AA for core host flows |
| Privacy | Guest list accessible only to host (+ invited collaborators P1); GDPR-ready deletion request path |

### 8.3 Compliance notes

- Store booking contracts/PDFs; retention policy documented.  
- Cookie/consent banner if required in market.  
- Cancellation/refund copy legally reviewed for beachhead.

---

## 9. Dependencies & assumptions

1. Beachhead city and currency chosen before build week 3.  
2. Ops can onboard ≥30 venues before public pilot.  
3. Ranker v1 ships without GPU infra (CPU features OK).  
4. Parking prediction ships even if only Estimated for most lots.  
5. Custom quotes may be email-assisted initially if venue portal lag.

---

## 10. Risks (PRD-level)

| Risk | Mitigation |
|------|------------|
| Double booking | Soft hold + DB constraints + webhook idempotency |
| Low supply quality | Listing QA checklist; admin approval |
| Hosts skip planning tools | Post-booking checklist CTA; email nudges |
| Prediction wrong | Label estimates; improve with live feedback |
| Scope creep | Strict P0; P1 backlog groomed weekly |

---

## 11. Release plan

| Milestone | Exit criteria |
|-----------|----------------|
| **M1 Design freeze** | IA + key wireframes approved; design system tokens set |
| **M2 Alpha** | Auth, catalog, search, recommend, venue portal calendar |
| **M3 Beta** | Booking + payments + vendors + parking + planning suite |
| **M4 Pilot** | Seed data live; 30 venues; invited hosts; metrics dashboard |
| **M5 GA (city 1)** | CSAT bar met; runbooks; support SLAs |

Indicative duration: **~20 weeks** from kickoff to pilot (per proposal).

---

## 12. Open decisions (resolve by M1)

| # | Decision | Options | Owner |
|---|----------|---------|-------|
| D1 | Beachhead city | TBD | PM + GTM |
| D2 | Commission % | 8–15% venue; vendor lead fee | PM + Finance |
| D3 | Hold duration | 10 vs 15 vs 20 min | PM + Eng |
| D4 | Invite editor depth | Simple templates vs rich builder | PM + Design |
| D5 | Parking data source | Partner API vs manual + model only | PM + Partnerships |

---

## 13. Approval

| Role | Name | Sign-off |
|------|------|----------|
| Product | | |
| Engineering lead | | |
| Design lead | | |
| Ops / supply | | |

---

*End of PRD — VenueAI MVP v1.0*
