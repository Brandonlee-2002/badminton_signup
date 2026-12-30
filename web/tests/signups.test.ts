import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createClient, type Client } from "@libsql/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createEvent, deleteEvent, getEventByCode, updateEvent } from "@/lib/events";
import { createTables } from "@/lib/schema";
import { addPlayer, findSignup, listPlayers, removePlayer, renamePlayer } from "@/lib/signups";
import type { BadmintonEvent, EventDetails } from "@/lib/types";

const details: EventDetails = {
  groupName: "Tuesday group",
  title: "Doubles night",
  eventDate: "2027-01-05",
  startTime: "19:00",
  endTime: "21:00",
  venueName: "Test Gym",
  venueAddress: "1 Main St",
  maxPlayers: 2,
  courtNumbers: "1, 2",
  notes: "",
};

let folder: string;
let db: Client;
let event: BadmintonEvent;

beforeEach(async () => {
  folder = mkdtempSync(join(tmpdir(), "badminton-"));
  db = createClient({ url: `file:${join(folder, "test.sqlite3")}` });
  await createTables(db);
  const code = await createEvent(db, details);
  event = (await getEventByCode(db, code))!;
});

afterEach(() => {
  db.close();
  rmSync(folder, { recursive: true });
});

async function lineup() {
  const players = await listPlayers(db, event.id);
  return {
    confirmed: players.filter((p) => !p.waitlisted).map((p) => p.name),
    waitlist: players.filter((p) => p.waitlisted).map((p) => p.name),
  };
}

async function signUpAll(...names: string[]) {
  const tokens: string[] = [];
  for (const name of names) {
    const result = await addPlayer(db, event.publicCode, name);
    if (!result.ok) throw new Error(result.reason);
    tokens.push(result.token);
  }
  return tokens;
}

describe("signing up", () => {
  it("puts players on the waitlist once the session is full", async () => {
    await signUpAll("Ann", "Ben", "Cat");
    expect(await lineup()).toEqual({ confirmed: ["Ann", "Ben"], waitlist: ["Cat"] });
  });

  it("rejects a name that is already signed up, ignoring case", async () => {
    await signUpAll("Ann");
    expect(await addPlayer(db, event.publicCode, "ANN")).toEqual({
      ok: false,
      reason: "duplicate-name",
    });
  });

  it("reports an unknown session", async () => {
    expect(await addPlayer(db, "missing", "Ann")).toEqual({
      ok: false,
      reason: "event-not-found",
    });
  });

  it("never goes over capacity when many people sign up at once", async () => {
    const names = Array.from({ length: 20 }, (_, i) => `Player ${i}`);
    await Promise.all(names.map((name) => addPlayer(db, event.publicCode, name)));
    const { confirmed, waitlist } = await lineup();
    expect(confirmed).toHaveLength(2);
    expect(waitlist).toHaveLength(18);
  });
});

describe("the waitlist", () => {
  it("promotes the first person waiting when a confirmed player leaves", async () => {
    const [ann] = await signUpAll("Ann", "Ben", "Cat", "Dan");
    await removePlayer(db, (await findSignup(db, event.publicCode, ann))!);
    expect(await lineup()).toEqual({ confirmed: ["Ben", "Cat"], waitlist: ["Dan"] });
  });

  it("promotes nobody when a waitlisted player leaves", async () => {
    const tokens = await signUpAll("Ann", "Ben", "Cat", "Dan");
    await removePlayer(db, (await findSignup(db, event.publicCode, tokens[2]))!);
    expect(await lineup()).toEqual({ confirmed: ["Ann", "Ben"], waitlist: ["Dan"] });
  });

  it("fills new spots when the organizer raises the capacity", async () => {
    await signUpAll("Ann", "Ben", "Cat", "Dan");
    await updateEvent(db, event.id, { ...details, maxPlayers: 3 });
    expect(await lineup()).toEqual({ confirmed: ["Ann", "Ben", "Cat"], waitlist: ["Dan"] });
  });

  it("keeps everyone confirmed when the organizer lowers the capacity", async () => {
    await signUpAll("Ann", "Ben", "Cat");
    await updateEvent(db, event.id, { ...details, maxPlayers: 1 });
    expect(await lineup()).toEqual({ confirmed: ["Ann", "Ben"], waitlist: ["Cat"] });
  });
});

describe("private tokens", () => {
  it("finds only the signup it belongs to, and only in that session", async () => {
    const [ann] = await signUpAll("Ann", "Ben");
    const otherCode = await createEvent(db, details);
    expect((await findSignup(db, event.publicCode, ann))?.name).toBe("Ann");
    expect(await findSignup(db, otherCode, ann)).toBeNull();
    expect(await findSignup(db, event.publicCode, "wrong")).toBeNull();
  });

  it("is not stored in the database", async () => {
    const [ann] = await signUpAll("Ann");
    const { rows } = await db.execute("SELECT cancel_token_hash FROM players");
    expect(rows[0].cancel_token_hash).not.toBe(ann);
  });
});

it("renames a player unless the name is taken", async () => {
  const [ann] = await signUpAll("Ann", "Ben");
  const player = (await findSignup(db, event.publicCode, ann))!;
  expect(await renamePlayer(db, player, "ben")).toEqual({ ok: false, reason: "duplicate-name" });
  expect(await renamePlayer(db, player, "Anna")).toEqual({ ok: true });
  expect((await lineup()).confirmed).toEqual(["Anna", "Ben"]);
});

it("deletes a session together with its signups", async () => {
  await signUpAll("Ann");
  await deleteEvent(db, event.id);
  expect(await getEventByCode(db, event.publicCode)).toBeNull();
  expect(await listPlayers(db, event.id)).toEqual([]);
});
