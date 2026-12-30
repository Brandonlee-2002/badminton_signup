import "server-only";
import { createClient, type Client } from "@libsql/client";
import { createTables } from "./schema";

let connection: Promise<Client> | undefined;

async function connect(): Promise<Client> {
  const url = process.env.TURSO_DATABASE_URL;
  if (!url && process.env.VERCEL) {
    throw new Error("Set TURSO_DATABASE_URL. Vercel does not keep local files.");
  }
  const db = createClient({
    url: url || "file:badminton.sqlite3",
    authToken: process.env.TURSO_AUTH_TOKEN || undefined,
  });
  await createTables(db);
  return db;
}

/** Opens the database on first use, then shares that one connection. */
export function getDb(): Promise<Client> {
  connection ??= connect().catch((error: unknown) => {
    connection = undefined; // Let the next request try again.
    throw error;
  });
  return connection;
}
