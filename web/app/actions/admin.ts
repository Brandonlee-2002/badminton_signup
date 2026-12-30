"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { createEvent, deleteEvent, updateEvent } from "@/lib/events";
import {
  endAdminSession,
  isAdminPassword,
  requireAdmin,
  startAdminSession,
} from "@/lib/session";
import { getPlayer, removePlayer } from "@/lib/signups";
import type { FormState } from "@/lib/types";
import { validateEvent } from "@/lib/validation";

function typedValues(form: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [field, value] of form) {
    if (typeof value === "string") values[field] = value;
  }
  return values;
}

export async function signIn(_previous: FormState, form: FormData): Promise<FormState> {
  const password = form.get("password");
  if (typeof password !== "string" || !isAdminPassword(password)) {
    return { status: "error", message: "Incorrect password." };
  }
  await startAdminSession();
  redirect("/admin");
}

export async function signOut(): Promise<void> {
  await endAdminSession();
  redirect("/");
}

export async function createEventAction(
  _previous: FormState,
  form: FormData,
): Promise<FormState> {
  await requireAdmin();
  const event = validateEvent(form);
  if (!event.ok) {
    return { status: "error", message: event.message, values: typedValues(form) };
  }
  await createEvent(await getDb(), event.value);
  revalidatePath("/admin");
  return { status: "success", message: "Session created." };
}

export async function updateEventAction(
  id: number,
  _previous: FormState,
  form: FormData,
): Promise<FormState> {
  await requireAdmin();
  const event = validateEvent(form);
  if (!event.ok) {
    return { status: "error", message: event.message, values: typedValues(form) };
  }
  await updateEvent(await getDb(), id, event.value);
  redirect(`/admin/events/${id}`);
}

export async function deleteEventAction(id: number): Promise<void> {
  await requireAdmin();
  await deleteEvent(await getDb(), id);
  revalidatePath("/admin");
}

export async function removePlayerAction(id: number): Promise<void> {
  await requireAdmin();
  const db = await getDb();
  const player = await getPlayer(db, id);
  if (!player) return;
  await removePlayer(db, player);
  revalidatePath(`/admin/events/${player.eventId}`);
}
