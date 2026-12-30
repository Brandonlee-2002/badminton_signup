import type { FormState } from "@/lib/types";

export function FormMessage({ state }: { state: FormState }) {
  if (!state.message) return null;
  return (
    <div className={`flash ${state.status}`} role={state.status === "error" ? "alert" : "status"}>
      {state.message}
    </div>
  );
}
