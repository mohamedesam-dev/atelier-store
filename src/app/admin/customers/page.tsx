import { getAdminCustomers } from "@/lib/admin-queries";
import { formatPrice } from "@/lib/catalog";
import { USER_ROLES, formatShortDate } from "@/lib/admin-validation";
import { updateUserRoleAction } from "@/app/admin/actions";
import { AdminForm, StatusBadge } from "@/components/admin-feedback";

export default async function AdminCustomersPage() {
  const customers = await getAdminCustomers();

  return (
    <div className="stack" style={{ "--stack": "2rem" } as React.CSSProperties}>
      <section>
        <h2 className="display-sm">Customers &amp; Staff</h2>
        <p className="mt-1 text-xs text-ink-soft">
          {customers.length} registered account
          {customers.length === 1 ? "" : "s"}. Manage admin privileges with
          care.
        </p>
      </section>

      {customers.length === 0 ? (
        <div className="border-hairline p-8 bg-stone-50">
          <p className="text-sm text-ink-soft">No registered users yet.</p>
        </div>
      ) : (
        <div className="divide-hairline border-hairline">
          {customers.map((account) => (
            <div
              key={account.id}
              className="p-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between bg-paper"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-sm font-medium">{account.name}</span>
                  <StatusBadge status={account.role} />
                </div>
                <p className="mt-1 text-xs text-ink-soft">{account.email}</p>
                <p className="mt-0.5 text-xs text-ink-mute">
                  Joined {formatShortDate(account.createdAt)} ·{" "}
                  {account.orderCount} order{account.orderCount === 1 ? "" : "s"}{" "}
                  · {formatPrice(account.totalSpentCents)} spent
                </p>
              </div>

              <AdminForm
                action={updateUserRoleAction}
                submitLabel="Set role"
                pendingLabel="Saving…"
                className="flex flex-wrap items-center gap-2"
              >
                <input type="hidden" name="id" value={account.id} />
                <label htmlFor={`role-${account.id}`} className="sr-only">
                  Role for {account.email}
                </label>
                <select
                  id={`role-${account.id}`}
                  name="role"
                  defaultValue={account.role}
                  className="w-36"
                >
                  {USER_ROLES.map((role) => (
                    <option key={role} value={role}>
                      {role.charAt(0).toUpperCase() + role.slice(1)}
                    </option>
                  ))}
                </select>
              </AdminForm>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
