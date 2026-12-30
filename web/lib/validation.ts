import type { EventDetails } from "./types";

type Validated<T> = { ok: true; value: T } | { ok: false; message: string };

const MAX_NAME_LENGTH = 80;

/** Form values can be text or files. Treat anything that isn't text as empty. */
export function readText(form: FormData, field: string): string {
  const value = form.get(field);
  return typeof value === "string" ? value.trim() : "";
}

export function validateName(form: FormData): Validated<string> {
  const name = readText(form, "name");
  if (!name) return { ok: false, message: "Please enter your name." };
  if (name.length > MAX_NAME_LENGTH) {
    return { ok: false, message: `Please use ${MAX_NAME_LENGTH} characters or fewer.` };
  }
  return { ok: true, value: name };
}

function isRealDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  // JavaScript turns February 30 into March 2, so check that it didn't move.
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

function isTime(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export function validateEvent(form: FormData): Validated<EventDetails> {
  const details: EventDetails = {
    groupName: readText(form, "groupName"),
    title: readText(form, "title"),
    eventDate: readText(form, "eventDate"),
    startTime: readText(form, "startTime"),
    endTime: readText(form, "endTime"),
    venueName: readText(form, "venueName"),
    venueAddress: readText(form, "venueAddress"),
    maxPlayers: Number(readText(form, "maxPlayers")),
    courtNumbers: readText(form, "courtNumbers"),
    notes: readText(form, "notes"),
  };

  const required = [
    details.groupName,
    details.title,
    details.eventDate,
    details.startTime,
    details.endTime,
    details.venueName,
    details.venueAddress,
  ];
  if (required.some((value) => value === "")) {
    return { ok: false, message: "Please complete all required event fields." };
  }
  if (!isRealDate(details.eventDate)) {
    return { ok: false, message: "Please enter a valid date." };
  }
  if (!isTime(details.startTime) || !isTime(details.endTime)) {
    return { ok: false, message: "Please enter valid start and end times." };
  }
  if (!Number.isSafeInteger(details.maxPlayers) || details.maxPlayers < 1) {
    return { ok: false, message: "Maximum players must be a whole number of 1 or more." };
  }
  return { ok: true, value: details };
}
