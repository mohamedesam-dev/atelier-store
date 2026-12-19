"use client";
import { useActionState } from "react";
import { subscribe } from "@/app/subscribe";

export function Newsletter() {
  const [message, action, pending] = useActionState(subscribe, "");
  return (
    <form className="stack" action={action}>
      <label htmlFor="footer-email" className="sr-only-focusable">
        Email address
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id="footer-email"
          className="min-w-0"
          type="email"
          name="email"
          required
          maxLength={254}
          placeholder="Email address"
          autoComplete="email"
        />
        <button type="submit" disabled={pending} className="btn btn-primary">
          Subscribe
        </button>
      </div>
      <p role="status">{message}</p>
    </form>
  );
}
