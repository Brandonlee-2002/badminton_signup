"use client";

import { useActionState } from "react";
import { cancelSignup, editSignup } from "@/app/actions/signup";
import { initialFormState } from "@/lib/types";
import { ConfirmButton } from "./confirm-button";
import { FormMessage } from "./form-message";

type Props = { publicCode: string; name: string; waitlisted: boolean };

export function MySignup({ publicCode, name, waitlisted }: Props) {
  const [state, action, pending] = useActionState(
    editSignup.bind(null, publicCode),
    initialFormState,
  );

  return (
    <div className="my-signup">
      <FormMessage state={state} />
      <p>
        <strong>You’re signed up as {name}.</strong>{" "}
        {waitlisted ? "You’re currently on the waitlist." : "Your spot is confirmed."}
      </p>
      <p className="muted">
        Your edit and unsign controls will be available when you return to this page on this device.
      </p>
      <form action={action} className="my-signup-edit">
        <label>
          Edit your name
          <input
            name="name"
            autoComplete="name"
            maxLength={80}
            defaultValue={state.values?.name ?? name}
            required
          />
        </label>
        <button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save changes"}
        </button>
      </form>
      <div className="my-signup-cancel">
        <ConfirmButton
          action={cancelSignup.bind(null, publicCode)}
          question="Unsign you from this session?"
        >
          Unsign me
        </ConfirmButton>
      </div>
    </div>
  );
}
