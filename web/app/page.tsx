import Link from "next/link";
import { connection } from "next/server";
import { getDb } from "@/lib/db";
import { listEvents } from "@/lib/events";
import { formatDate } from "@/lib/format";

export default async function HomePage() {
  await connection(); // Load sessions on every visit, not once at build time.
  const events = await listEvents(await getDb());

  return (
    <>
      <section className="hero">
        <p className="eyebrow">SESSION MANAGER</p>
        <h1>Badminton sessions</h1>
        <p>Create a shareable signup page for each group, session, or tournament.</p>
      </section>
      {events.length > 0 ? (
        <div className="event-grid">
          {events.map((event) => (
            <Link key={event.id} className="event-card" href={`/j/${event.publicCode}`}>
              <span className="eyebrow">{event.groupName}</span>
              <h2>{event.title}</h2>
              <p>{formatDate(event.eventDate)} · {event.startTime}–{event.endTime}</p>
              <p>{event.venueName}</p>
            </Link>
          ))}
        </div>
      ) : (
        <div className="empty">No sessions yet. Use the Organizer page to create the first one.</div>
      )}
    </>
  );
}
