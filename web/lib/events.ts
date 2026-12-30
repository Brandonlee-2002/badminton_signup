import { randomBytes } from "node:crypto";
import type { Client, Row } from "@libsql/client";
import { fillOpenSpots } from "./signups";
import type { BadmintonEvent, EventDetails } from "./types";

/** Database columns use snake_case and TypeScript uses camelCase. */
function toEvent(row: Row): BadmintonEvent {
  return {
    id: Number(row.id),
    publicCode: String(row.public_code),
    title: String(row.title),
    eventDate: String(row.event_date),
    startTime: String(row.start_time),
    endTime: String(row.end_time),
    venueName: String(row.venue_name),
    venueAddress: String(row.venue_address),
    maxPlayers: Number(row.max_players),
    courtNumbers: String(row.court_numbers),
    notes: String(row.notes),
  };
}

export async function listEvents(db: Client): Promise<BadmintonEvent[]> {
  const result = await db.execute(
    "SELECT * FROM events ORDER BY event_date DESC, start_time DESC",
  );
  return result.rows.map(toEvent);
}

export async function getEventByCode(
  db: Client,
  publicCode: string,
): Promise<BadmintonEvent | null> {
  const result = await db.execute({
    sql: "SELECT * FROM events WHERE public_code = ?",
    args: [publicCode],
  });
  return result.rows.length > 0 ? toEvent(result.rows[0]) : null;
}

export async function getEventById(db: Client, id: number): Promise<BadmintonEvent | null> {
  const result = await db.execute({
    sql: "SELECT * FROM events WHERE id = ?",
    args: [id],
  });
  return result.rows.length > 0 ? toEvent(result.rows[0]) : null;
}

/** Saves a new session and returns the code for its share link. */
export async function createEvent(db: Client, details: EventDetails): Promise<string> {
  // group_name is no longer used, but databases from the Flask app require a value.
  const publicCode = randomBytes(12).toString("base64url");
  await db.execute({
    sql: `INSERT INTO events
            (public_code, group_name, title, event_date, start_time, end_time,
             venue_name, venue_address, max_players, court_numbers, notes)
          VALUES
            (:publicCode, '', :title, :eventDate, :startTime, :endTime,
             :venueName, :venueAddress, :maxPlayers, :courtNumbers, :notes)`,
    args: { publicCode, ...details },
  });
  return publicCode;
}

export async function updateEvent(
  db: Client,
  id: number,
  details: EventDetails,
): Promise<void> {
  await db.batch(
    [
      {
        sql: `UPDATE events SET
                title = :title, event_date = :eventDate,
                start_time = :startTime, end_time = :endTime,
                venue_name = :venueName, venue_address = :venueAddress,
                max_players = :maxPlayers, court_numbers = :courtNumbers, notes = :notes
              WHERE id = :id`,
        args: { id, ...details },
      },
      fillOpenSpots(id), // The organizer may have raised the capacity.
    ],
    "write",
  );
}

export async function deleteEvent(db: Client, id: number): Promise<void> {
  await db.batch(
    [
      { sql: "DELETE FROM players WHERE event_id = ?", args: [id] },
      { sql: "DELETE FROM events WHERE id = ?", args: [id] },
    ],
    "write",
  );
}
