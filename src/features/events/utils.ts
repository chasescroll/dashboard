import type { EventSummary } from "./api/eventsApi";

export function filterEventsByQuery(
  events: EventSummary[],
  query: string
): EventSummary[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return events;
  return events.filter(
    (evt) =>
      evt.eventName.toLowerCase().includes(normalized) ||
      evt.eventType.toLowerCase().includes(normalized)
  );
}

export function sortEventsByDate(
  events: EventSummary[],
  order: "newest" | "oldest" = "newest"
): EventSummary[] {
  return [...events].sort((a, b) => {
    const aTime = a.startDate ?? 0;
    const bTime = b.startDate ?? 0;
    return order === "newest" ? bTime - aTime : aTime - bTime;
  });
}
