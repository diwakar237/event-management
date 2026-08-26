import type { EventType, TimelineMilestone } from "./types";

function addDays(iso: string, days: number): string {
  const d = new Date(iso + "T12:00:00");
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

const PLAYBOOKS: Record<EventType, { offset: number; label: string; owner: string }[]> = {
  wedding: [
    { offset: -84, label: "Book remaining vendors", owner: "Host" },
    { offset: -56, label: "Décor concept / tasting", owner: "Decorator" },
    { offset: -28, label: "Send invitations", owner: "Host" },
    { offset: -14, label: "RSVP cutoff · final headcount to caterer", owner: "Host" },
    { offset: -7, label: "Confirm load-in & parking note", owner: "Planner" },
    { offset: 0, label: "Event day", owner: "All" },
  ],
  corporate: [
    { offset: -42, label: "Confirm AV run-of-show", owner: "Host" },
    { offset: -28, label: "Finalize catering headcount estimate", owner: "Host" },
    { offset: -14, label: "Send attendee invites", owner: "Host" },
    { offset: -7, label: "Share parking forecast with attendees", owner: "Host" },
    { offset: -2, label: "Final headcount to venue", owner: "Host" },
    { offset: 0, label: "Event day", owner: "All" },
  ],
  birthday: [
    { offset: -28, label: "Confirm décor & cake vendor", owner: "Host" },
    { offset: -14, label: "Send invitations", owner: "Host" },
    { offset: -7, label: "RSVP check-in", owner: "Host" },
    { offset: 0, label: "Event day", owner: "All" },
  ],
  conference: [
    { offset: -56, label: "Speaker & agenda lock", owner: "Host" },
    { offset: -28, label: "Registration open", owner: "Host" },
    { offset: -14, label: "AV rehearsal booking", owner: "Host" },
    { offset: -3, label: "Final attendee list to venue", owner: "Host" },
    { offset: 0, label: "Event day", owner: "All" },
  ],
  fundraiser: [
    { offset: -56, label: "Sponsor packages final", owner: "Host" },
    { offset: -28, label: "Invitations & ticket links", owner: "Host" },
    { offset: -14, label: "Program & seating draft", owner: "Planner" },
    { offset: -7, label: "Parking & arrival plan", owner: "Host" },
    { offset: 0, label: "Event day", owner: "All" },
  ],
  gala: [
    { offset: -70, label: "Book entertainment & décor", owner: "Host" },
    { offset: -35, label: "Send formal invitations", owner: "Host" },
    { offset: -14, label: "RSVP cutoff", owner: "Host" },
    { offset: -7, label: "Final headcount & floor plan", owner: "Planner" },
    { offset: 0, label: "Event day", owner: "All" },
  ],
};

export function generateTimeline(eventDate: string, eventType: EventType): TimelineMilestone[] {
  const steps = PLAYBOOKS[eventType] ?? PLAYBOOKS.corporate;
  return steps.map((s, i) => ({
    id: `m-${i}`,
    label: s.label,
    dueDate: addDays(eventDate, s.offset),
    status: "todo" as const,
    owner: s.owner,
  }));
}
