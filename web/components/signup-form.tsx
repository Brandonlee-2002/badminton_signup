"use client";

import { useActionState } from "react";
import { signUp } from "@/app/actions/signup";
import { initialFormState } from "@/lib/types";
import { FormMessage } from "./form-message";

export function SignupForm({ publicCode }: { publicCode: string }) {
  const [state, action, pending] = useActionState(
    signUp.bind(null, publicCode),
    initialFormState,
  );

  return (
    <>
      <p className="section-intro">
        Add your name to the lineup. If the session is full, you’ll be added to the waitlist in
        signup order.
      </p>
      <FormMessage state={state} />
      <form action={action} className="signup-form single-signup">
        <label>
          Your name
          <input
            name="name"
            autoComplete="name"
            placeholder="e.g. Alex Chen"
            maxLength={80}
            defaultValue={state.values?.name}
            required
          />
        </label>
        <button type="submit" disabled={pending}>
          {pending ? "Signing up…" : "Sign me up"}
        </button>
      </form>
    </>
  );
}
