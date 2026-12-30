/** The details an organizer fills in for a session. */
export type EventDetails = {
  groupName: string;
  title: string;
  /** YYYY-MM-DD */
  eventDate: string;
  /** HH:MM, 24-hour */
  startTime: string;
  /** HH:MM, 24-hour */
  endTime: string;
  venueName: string;
  venueAddress: string;
  maxPlayers: number;
  /** Comma-separated, for example "2, 3, 4" */
  courtNumbers: string;
  notes: string;
};

/** A saved session. `publicCode` is the hard-to-guess part of its share link. */
export type BadmintonEvent = EventDetails & {
  id: number;
  publicCode: string;
};

export type Player = {
  id: number;
  eventId: number;
  name: string;
  waitlisted: boolean;
};

export type SignupResult =
  | { ok: true; token: string; waitlisted: boolean }
  | { ok: false; reason: "duplicate-name" | "event-not-found" };

export type RenameResult =
  | { ok: true }
  | { ok: false; reason: "duplicate-name" | "signup-not-found" };

/** What a form's Server Action sends back to the form. */
export type FormState = {
  status: "idle" | "success" | "error";
  message: string;
  /** What the person typed, so an error doesn't clear the form. */
  values?: Record<string, string>;
};

export const initialFormState: FormState = { status: "idle", message: "" };
