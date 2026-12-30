"use client";

import { useActionState } from "react";
import { signIn } from "@/app/actions/admin";
import { initialFormState } from "@/lib/types";
import { FormMessage } from "./form-message";

export function LoginForm() {
  const [state, action, pending] = useActionState(signIn, initialFormState);
  return (
    <form action={action}>
      <FormMessage state={state} />
      <label>
        Password
        <input type="password" name="password" autoComplete="current-password" required autoFocus />
      </label>
      <button type="submit" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
