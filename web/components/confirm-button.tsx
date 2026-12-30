"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

type Props = {
  /** A Server Action that takes no input. */
  action: () => Promise<void>;
  question: string;
  children: ReactNode;
};

function DangerButton({ children }: { children: ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button className="danger" type="submit" disabled={pending}>
      {children}
    </button>
  );
}

/** A red button that asks "are you sure?" before it runs its action. */
export function ConfirmButton({ action, question, children }: Props) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm(question)) event.preventDefault();
      }}
    >
      <DangerButton>{children}</DangerButton>
    </form>
  );
}
