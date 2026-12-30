import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { updateEventAction } from "@/app/actions/admin";
import { EventForm } from "@/components/event-form";
import { getDb } from "@/lib/db";
import { getEventById } from "@/lib/events";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "Edit session" };

export default async function EditEventPage({ params }: PageProps<"/admin/events/[id]/edit">) {
  await requireAdmin();
  const event = await getEventById(await getDb(), Number((await params).id));
  if (!event) notFound();

  return (
    <>
      <div className="admin-header">
        <div>
          <p className="eyebrow">ORGANIZER AREA</p>
          <h1>Edit event details</h1>
          <p className="muted">
            Changes apply immediately to the public page. Existing signups are preserved.
          </p>
        </div>
        <Link href={`/admin/events/${event.id}`}>← Manage players</Link>
      </div>
      <section className="panel">
        <EventForm
          action={updateEventAction.bind(null, event.id)}
          submitLabel="Save changes"
          event={event}
        />
      </section>
    </>
  );
}
