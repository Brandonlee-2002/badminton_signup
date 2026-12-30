"use client";

import Link from "next/link";
import { useActionState } from "react";
import { type BadmintonEvent, type FormState, initialFormState } from "@/lib/types";
import { FormMessage } from "./form-message";

type Props = {
  action: (previous: FormState, form: FormData) => Promise<FormState>;
  submitLabel: string;
  /** The session to edit. Leave it out to create a new one. */
  event?: BadmintonEvent;
};

/** Used both to create a session and to edit one. */
export function EventForm({ action, submitLabel, event }: Props) {
  const [state, formAction, pending] = useActionState(action, initialFormState);

  // After an error, show what the organizer typed instead of the saved values.
  const valueOf = (field: keyof BadmintonEvent, fallback = "") =>
    state.values?.[field] ?? String(event?.[field] ?? fallback);

  return (
    <>
      <FormMessage state={state} />
      <form action={formAction} className="admin-form">
        <label>
          Group name
          <input name="groupName" placeholder="Tuesday Mixed Doubles" defaultValue={valueOf("groupName")} required />
        </label>
        <label>
          Session title
          <input name="title" placeholder="Tuesday night badminton" defaultValue={valueOf("title")} required />
        </label>
        <div className="two-col">
          <label>
            Date
            <input type="date" name="eventDate" defaultValue={valueOf("eventDate")} required />
          </label>
          <label>
            Maximum players
            <input type="number" name="maxPlayers" min="1" defaultValue={valueOf("maxPlayers", "16")} required />
          </label>
        </div>
        <div className="two-col">
          <label>
            Start time
            <input type="time" name="startTime" defaultValue={valueOf("startTime")} required />
          </label>
          <label>
            End time
            <input type="time" name="endTime" defaultValue={valueOf("endTime")} required />
          </label>
        </div>
        <label>
          Venue name
          <input name="venueName" placeholder="Synergy Mission" defaultValue={valueOf("venueName")} required />
        </label>
        <label>
          Venue address
          <input name="venueAddress" placeholder="46049 Warm Springs Blvd, Fremont, CA" defaultValue={valueOf("venueAddress")} required />
        </label>
        <label>
          <span>Court numbers <small>Comma-separated</small></span>
          <input name="courtNumbers" placeholder="2, 3, 4, 5" defaultValue={valueOf("courtNumbers")} />
        </label>
        <label>
          Notes
          <textarea name="notes" placeholder="Court costs are split between players." defaultValue={valueOf("notes")} />
        </label>
        <div className="manage-actions">
          <button type="submit" disabled={pending}>{pending ? "Saving…" : submitLabel}</button>
          {event && <Link className="button secondary" href={`/admin/events/${event.id}`}>Cancel</Link>}
        </div>
      </form>
    </>
  );
}
