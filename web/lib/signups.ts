import { createHash, randomBytes } from "node:crypto";
import type { Client, InStatement, Row } from "@libsql/client";
import type { Player, RenameResult, SignupResult } from "./types";

function toPlayer(row: Row): Player {
  return {
    id: Number(row.id),
    eventId: Number(row.event_id),
    name: String(row.name),
    waitlisted: Number(row.waitlisted) === 1,
  };
}

/** Only the hash is stored, so a leaked database can't be used to edit signups. */
function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/**
 * Moves people off the waitlist, first come first served, into any open spots.
 * Run it after anything that can open a spot.
 */
export function fillOpenSpots(eventId: number): InStatement {
  return {
    sql: `UPDATE players SET waitlisted = 0 WHERE id IN (
            SELECT id FROM players
            WHERE event_id = :eventId AND waitlisted = 1
            ORDER BY id
            LIMIT MAX(0,
              (SELECT max_players FROM events WHERE id = :eventId) -
              (SELECT COUNT(*) FROM players WHERE event_id = :eventId AND waitlisted = 0)
            )
          )`,
    args: { eventId },
  };
}

export async function listPlayers(db: Client, eventId: number): Promise<Player[]> {
  const result = await db.execute({
    sql: "SELECT * FROM players WHERE event_id = ? ORDER BY waitlisted, id",
    args: [eventId],
  });
  return result.rows.map(toPlayer);
}

/**
 * Adds a player, or puts them on the waitlist when the session is full.
 *
 * The duplicate check, the capacity check and the insert are one SQL statement.
 * If they were separate, two people signing up at the same moment could both
 * see one open spot and both take it.
 */
export async function addPlayer(
  db: Client,
  publicCode: string,
  name: string,
): Promise<SignupResult> {
  const token = randomBytes(24).toString("base64url");
  const result = await db.execute({
    sql: `INSERT INTO players (event_id, name, waitlisted, cancel_token_hash)
          SELECT
            events.id,
            :name,
            (SELECT COUNT(*) FROM players
             WHERE event_id = events.id AND waitlisted = 0) >= events.max_players,
            :tokenHash
          FROM events
          WHERE public_code = :publicCode
            AND NOT EXISTS (
              SELECT 1 FROM players
              WHERE event_id = events.id AND LOWER(name) = LOWER(:name)
            )
          RETURNING waitlisted`,
    args: { name, tokenHash: hashToken(token), publicCode },
  });

  if (result.rows.length > 0) {
    return { ok: true, token, waitlisted: Number(result.rows[0].waitlisted) === 1 };
  }
  const event = await db.execute({
    sql: "SELECT 1 FROM events WHERE public_code = ?",
    args: [publicCode],
  });
  return {
    ok: false,
    reason: event.rows.length > 0 ? "duplicate-name" : "event-not-found",
  };
}

/** Finds the signup that a private token belongs to, within one session. */
export async function findSignup(
  db: Client,
  publicCode: string,
  token: string,
): Promise<Player | null> {
  const result = await db.execute({
    sql: `SELECT players.* FROM players
          JOIN events ON events.id = players.event_id
          WHERE events.public_code = ? AND players.cancel_token_hash = ?`,
    args: [publicCode, hashToken(token)],
  });
  return result.rows.length > 0 ? toPlayer(result.rows[0]) : null;
}

export async function renamePlayer(
  db: Client,
  player: Player,
  name: string,
): Promise<RenameResult> {
  const duplicate = await db.execute({
    sql: `SELECT 1 FROM players
          WHERE event_id = ? AND id != ? AND LOWER(name) = LOWER(?)`,
    args: [player.eventId, player.id, name],
  });
  if (duplicate.rows.length > 0) return { ok: false, reason: "duplicate-name" };

  const result = await db.execute({
    sql: "UPDATE players SET name = ? WHERE id = ?",
    args: [name, player.id],
  });
  return result.rowsAffected > 0 ? { ok: true } : { ok: false, reason: "signup-not-found" };
}

/** Removes a player and gives their spot to the first person on the waitlist. */
export async function removePlayer(db: Client, player: Player): Promise<void> {
  // A batch is a transaction: either both statements happen or neither does.
  await db.batch(
    [
      { sql: "DELETE FROM players WHERE id = ?", args: [player.id] },
      fillOpenSpots(player.eventId),
    ],
    "write",
  );
}

export async function getPlayer(db: Client, id: number): Promise<Player | null> {
  const result = await db.execute({
    sql: "SELECT * FROM players WHERE id = ?",
    args: [id],
  });
  return result.rows.length > 0 ? toPlayer(result.rows[0]) : null;
}
