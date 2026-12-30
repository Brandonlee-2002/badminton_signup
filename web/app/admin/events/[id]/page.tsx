import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { removePlayerAction } from "@/app/actions/admin";
import { ConfirmButton } from "@/components/confirm-button";
import { getDb } from "@/lib/db";
import { getEventById } from "@/lib/events";
import { formatDate } from "@/lib/format";
import { requireAdmin } from "@/lib/session";
import { listPlayers } from "@/lib/signups";

export const metadata: Metadata = { title: "Manage players" };

export default async function ManagePlayersPage({ params }: PageProps<"/admin/events/[id]">) {
  await requireAdmin();
  const db = await getDb();
  const event = await getEventById(db, Number((await params).id));
  if (!event) notFound();
  const players = await listPlayers(db, event.id);

  return (
    <>
      <div className="admin-header">
        <div>
          <p className="eyebrow">ORGANIZER AREA</p>
          <h1>{event.title}</h1>
          <p className="muted">{formatDate(event.eventDate)} · Capacity: {event.maxPlayers} players</p>
        </div>
        <div className="admin-header-links">
          <Link href={`/admin/events/${event.id}/edit`}>Edit details</Link>
          <Link href="/admin">← Dashboard</Link>
        </div>
      </div>
      <section className="panel">
        <div className="section-heading"><h2>Players and waitlist</h2></div>
        {players.length > 0 ? (
          <div className="admin-events">
            {players.map((player) => (
              <article key={player.id} className="admin-event">
                <div>
                  <strong>{player.name}</strong>
                  <p>{player.waitlisted ? "Waitlist player" : "Confirmed player"}</p>
                </div>
                <ConfirmButton
                  action={removePlayerAction.bind(null, player.id)}
                  question={`Remove ${player.name}?`}
                >
                  Remove
                </ConfirmButton>
              </article>
            ))}
          </div>
        ) : (
          <p className="muted">No signups yet.</p>
        )}
      </section>
    </>
  );
}
