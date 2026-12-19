"use client";

import { useActionState } from "react";
import type { AdminActionState } from "@/app/admin/actions";

const initialState: AdminActionState = { ok: false, message: "" };

export function AdminForm({
  action,
  className = "",
  submitLabel,
  submitClassName = "btn btn-primary btn-sm",
  pendingLabel = "Saving…",
  children,
}: {
  action: (
    prev: AdminActionState,
    form: FormData,
  ) => Promise<AdminActionState>;
  className?: string;
  submitLabel: string;
  submitClassName?: string;
  pendingLabel?: string;
  children: React.ReactNode;
}) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className={className}>
      {children}
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className={submitClassName}>
          {pending ? pendingLabel : submitLabel}
        </button>
        {state.message && (
          <p
            role="status"
            aria-live="polite"
            className={`text-xs ${state.ok ? "text-accent" : "text-danger"}`}
          >
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    pending: "border-hairline text-ink-soft bg-stone-50",
    paid: "border-accent text-accent bg-paper",
    shipped: "border-ink bg-ink text-paper",
    cancelled: "border-danger text-danger bg-paper",
    admin: "border-ink bg-ink text-paper",
    customer: "border-hairline text-ink-soft bg-stone-50",
    low: "border-danger text-danger bg-paper",
    ok: "border-accent text-accent bg-paper",
  };
  return (
    <span
      className={`label-caps inline-block border px-2 py-1 ${styles[status] ?? styles.pending}`}
    >
      {status}
    </span>
  );
}
