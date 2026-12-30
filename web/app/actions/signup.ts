"use server";

import { revalidatePath } from "next/cache";
import { getDb } from "@/lib/db";
import { clearSignupToken, getSignupToken, saveSignupToken } from "@/lib/session";
import { addPlayer, findSignup, removePlayer, renamePlayer } from "@/lib/signups";
import type { FormState, Player } from "@/lib/types";
import { readText, validateName } from "@/lib/validation";

const DUPLICATE_NAME = "That name is already signed up.";
const NOT_FOUND = "This signup no longer exists. Reload the page to sign up again.";

function failed(message: string, form: FormData): FormState {
  return { status: "error", message, values: { name: readText(form, "name") } };
}

/** The signup made on this device, proven by the private token in its cookie. */
async function findMySignup(publicCode: string): Promise<Player | null> {
  const token = await getSignupToken(publicCode);
  return token ? findSignup(await getDb(), publicCode, token) : null;
}

export async function signUp(
  publicCode: string,
  _previous: FormState,
  form: FormData,
): Promise<FormState> {
  const name = validateName(form);
  if (!name.ok) return failed(name.message, form);

  // A second tab could still show the form. Replacing the cookie would leave
  // the first signup with no way to edit or cancel it.
  if (await findMySignup(publicCode)) {
    return failed("You already signed up on this device. Reload to see it.", form);
  }

  const result = await addPlayer(await getDb(), publicCode, name.value);
  if (!result.ok) {
    return failed(
      result.reason === "duplicate-name" ? DUPLICATE_NAME : "This session no longer exists.",
      form,
    );
  }

  await saveSignupToken(publicCode, result.token);
  revalidatePath(`/j/${publicCode}`);
  return { status: "success", message: "" };
}

export async function editSignup(
  publicCode: string,
  _previous: FormState,
  form: FormData,
): Promise<FormState> {
  const name = validateName(form);
  if (!name.ok) return failed(name.message, form);

  const signup = await findMySignup(publicCode);
  if (!signup) return failed(NOT_FOUND, form);

  const result = await renamePlayer(await getDb(), signup, name.value);
  if (!result.ok) {
    return failed(result.reason === "duplicate-name" ? DUPLICATE_NAME : NOT_FOUND, form);
  }

  revalidatePath(`/j/${publicCode}`);
  return { status: "success", message: "Your signup was updated." };
}

export async function cancelSignup(publicCode: string): Promise<void> {
  const signup = await findMySignup(publicCode);
  if (signup) await removePlayer(await getDb(), signup);
  await clearSignupToken(publicCode);
  revalidatePath(`/j/${publicCode}`);
}
