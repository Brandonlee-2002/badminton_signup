import type { Metadata } from "next";
import Link from "next/link";
import { createEventAction, deleteEventAction, signOut } from "@/app/actions/admin";
import { ConfirmButton } from "@/components/confirm-button";
import { EventForm } from "@/components/event-form";
import { getDb } from "@/lib/db";
import { listEvents } from "@/lib/events";
import { formatDate } from "@/lib/format";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "Organizer dashboard" };

export default async function DashboardPage() {
  await requireAdmin();
  const events = await listEvents(await getDb());

  return (
    <>
      <div className="admin-header">
        <div><p className="eyebrow">ORGANIZER AREA</p><h1>Dashboard</h1></div>
        <form action={signOut}><button className="button secondary" type="submit">Sign out</button></form>
      </div>
      <section className="panel">
        <div className="section-heading"><h2>Create a session</h2></div>
        <EventForm action={createEventAction} submitLabel="Create session" />
      </section>
      <section className="panel" style={{ marginTop: 24 }}>
        <div className="section-heading"><h2>Your sessions</h2></div>
        {events.length > 0 ? (
          <div className="admin-events">
            {events.map((event) => (
              <article key={event.id} className="admin-event">
                <div>
                  <span className="eyebrow">{event.groupName}</span>
                  <h3>{event.title}</h3>
                  <p>
                    {formatDate(event.eventDate)} ·{" "}
                    <Link href={`/admin/events/${event.id}`}>Manage players</Link> ·{" "}
                    <Link href={`/admin/events/${event.id}/edit`}>Edit details</Link> ·{" "}
                    <a href={`/j/${event.publicCode}`} target="_blank">Open public page ↗</a>
                  </p>
                </div>
                <ConfirmButton
                  action={deleteEventAction.bind(null, event.id)}
                  question="Delete this session and all signups?"
                >
                  Delete
                </ConfirmButton>
              </article>
            ))}
          </div>
        ) : (
          <p className="muted">No sessions created yet.</p>
        )}
      </section>
    </>
  );
}
