import "server-only";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { user } from "@/db/schema";
import { auth } from "@/lib/auth";
import type { UserRole } from "@/lib/admin-validation";

export type AdminActor = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
};

export type AdminAccess =
  | { status: "unauthenticated" }
  | { status: "forbidden"; actor: AdminActor }
  | { status: "authorized"; actor: AdminActor };

function isAllowlistedAdmin(email: string): boolean {
  const raw = process.env.ADMIN_EMAILS;
  if (!raw) return false;
  const normalized = email.trim().toLowerCase();
  return raw
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean)
    .includes(normalized);
}

/**
 * Resolves the caller's session and always verifies the current role from the
 * database so revoked admin privileges take effect immediately.
 */
export async function getAdminAccess(): Promise<AdminAccess> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) {
    return { status: "unauthenticated" };
  }

  const [record] = await db
    .select({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    })
    .from(user)
    .where(eq(user.id, session.user.id))
    .limit(1);

  if (!record) {
    return { status: "unauthenticated" };
  }

  const role: UserRole = record.role === "admin" ? "admin" : "customer";
  const actor: AdminActor = {
    id: record.id,
    email: record.email,
    name: record.name,
    role,
  };

  if (role === "admin" || isAllowlistedAdmin(record.email)) {
    return { status: "authorized", actor };
  }

  return { status: "forbidden", actor };
}

export async function requireAdmin(): Promise<AdminActor> {
  const access = await getAdminAccess();
  if (access.status !== "authorized") {
    throw new Error("ADMIN_REQUIRED");
  }
  return access.actor;
}
