import type { BadmintonEvent } from "./types";

/** "2027-01-05" becomes "Tuesday, January 5, 2027". */
export function formatDate(date: string): string {
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return date;
  return new Intl.DateTimeFormat("en-US", { dateStyle: "full", timeZone: "UTC" }).format(parsed);
}

export function splitCourts(courtNumbers: string): string[] {
  return courtNumbers
    .split(",")
    .map((court) => court.trim())
    .filter(Boolean);
}

export type TextPart = { type: "text" | "link"; value: string };

/** Splits a note into plain text and web links, so links can be clickable. */
export function splitLinks(text: string): TextPart[] {
  const parts: TextPart[] = [];
  let last = 0;
  for (const match of text.matchAll(/https?:\/\/[^\s<]+/g)) {
    // "See https://example.com." should not include the final full stop.
    const url = match[0].replace(/[.,!?;:)]+$/, "");
    if (match.index > last) parts.push({ type: "text", value: text.slice(last, match.index) });
    parts.push({ type: "link", value: url });
    last = match.index + url.length;
  }
  if (last < text.length) parts.push({ type: "text", value: text.slice(last) });
  return parts;
}

/** Commas, semicolons and line breaks have special meanings in calendar files. */
function escapeCalendarText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/([,;])/g, "\\$1")
    .replace(/\r\n|\r|\n/g, "\\n");
}

export function buildCalendar(event: BadmintonEvent, now: Date): string {
  const localTime = (time: string) =>
    `${event.eventDate.replaceAll("-", "")}T${time.replace(":", "")}00`;
  const stamp = now.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const location = `${event.venueName}, ${event.venueAddress}`;

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Badminton Signup//EN",
    "BEGIN:VEVENT",
    `UID:${event.publicCode}@badminton-signup`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${localTime(event.startTime)}`,
    `DTEND:${localTime(event.endTime)}`,
    `SUMMARY:${escapeCalendarText(event.title)}`,
    `LOCATION:${escapeCalendarText(location)}`,
    `DESCRIPTION:${escapeCalendarText(event.notes)}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
