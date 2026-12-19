"use server";
import { db } from "@/db";
import { newsletter } from "@/db/schema";
import { normalizeEmail } from "@/lib/email";

// Bound write traffic per worker even when there is no trusted client IP.
let until = 0;
let requests = 0;
export async function subscribe(_previous: string, form: FormData) {
  if (Date.now() >= until) {
    until = Date.now() + 60000;
    requests = 0;
  }
  if (++requests > 100) return "Please try again in a minute.";
  const email = normalizeEmail(
    form instanceof FormData ? form.get("email") : null,
  );
  if (!email) return "Please enter a valid email address.";
  try {
    await db.insert(newsletter).values({ email }).onConflictDoNothing();
    return "Thank you. Your subscription request has been saved.";
  } catch {
    return "We couldn’t save your request. Please try again.";
  }
}
