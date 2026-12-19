import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getAdminAccess } from "@/lib/admin-auth";
import { AdminNav } from "@/components/admin-nav";

export const metadata: Metadata = {
  title: "Admin — Atelier",
  robots: { index: false, follow: false },
};

async function AdminGate({ children }: { children: React.ReactNode }) {
  const access = await getAdminAccess();

  if (access.status === "unauthenticated") {
    return (
      <main className="container-prose section-y min-h-[36rem]">
        <p className="eyebrow text-ink-mute">Atelier Administration</p>
        <h1 className="mt-3">Sign in required</h1>
        <p className="mt-4 max-w-prose text-ink-soft">
          Please sign in with an administrator account to access the store
          dashboard.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link href="/account" className="btn btn-primary">
            Go to sign in
          </Link>
          <Link href="/" className="btn">
            Back to store
          </Link>
        </div>
      </main>
    );
  }

  if (access.status === "forbidden") {
    return (
      <main className="container-prose section-y min-h-[36rem]">
        <p className="eyebrow text-danger">Access denied</p>
        <h1 className="mt-3">Admin privileges required</h1>
        <p className="mt-4 max-w-prose text-ink-soft">
          Signed in as <strong>{access.actor.email}</strong>, which currently
          has the <span className="label-caps">{access.actor.role}</span> role.
          Grant this user the <code>admin</code> role in the database (or add
          their email to <code>ADMIN_EMAILS</code>) to unlock the dashboard.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link href="/account" className="btn btn-primary">
            Manage account
          </Link>
          <Link href="/" className="btn">
            Back to store
          </Link>
        </div>
      </main>
    );
  }

  return (
    <div className="container-page py-8 lg:py-12 min-h-[42rem]">
      <div className="border-b-hairline pb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-ink-mute">Atelier Control Room</p>
          <h1 className="display-sm mt-2">Admin Dashboard</h1>
        </div>
        <div className="flex flex-wrap items-center gap-6">
          <p className="text-xs text-ink-soft">
            Signed in as <span className="text-ink">{access.actor.email}</span>
          </p>
          <Link href="/" className="link-nav">
            View store
          </Link>
        </div>
      </div>

      <div className="mt-6 lg:mt-8 grid gap-8 lg:grid-cols-[13rem_minmax(0,1fr)]">
        <AdminNav />
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="container-page py-16">
          <p role="status" className="label-caps text-ink-mute">
            Loading admin dashboard…
          </p>
        </div>
      }
    >
      <AdminGate>{children}</AdminGate>
    </Suspense>
  );
}
