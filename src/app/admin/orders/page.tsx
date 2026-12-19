import { getAdminOrders } from "@/lib/admin-queries";
import { formatPrice } from "@/lib/catalog";
import { ORDER_STATUSES, formatShortDate } from "@/lib/admin-validation";
import { updateOrderStatusAction } from "@/app/admin/actions";
import { AdminForm, StatusBadge } from "@/components/admin-feedback";

export default async function AdminOrdersPage() {
  const orders = await getAdminOrders();

  return (
    <div className="stack" style={{ "--stack": "2rem" } as React.CSSProperties}>
      <section>
        <h2 className="display-sm">Orders</h2>
        <p className="mt-1 text-xs text-ink-soft">
          Track customer orders and update fulfillment status.
        </p>
      </section>

      {orders.length === 0 ? (
        <div className="border-hairline p-8 bg-stone-50">
          <p className="text-sm text-ink-soft">
            No orders have been recorded yet. Once checkout creates order rows,
            they will appear here for fulfillment.
          </p>
        </div>
      ) : (
        <div className="divide-hairline border-hairline">
          {orders.map((item) => (
            <div
              key={item.id}
              className="p-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between bg-paper"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-sm font-medium">
                    Order #{item.id.slice(0, 8)}
                  </span>
                  <StatusBadge status={item.status} />
                </div>
                <p className="mt-1 text-xs text-ink-soft">
                  {item.customerName} ({item.customerEmail})
                </p>
                <p className="mt-0.5 text-xs text-ink-mute">
                  {formatShortDate(item.createdAt)} · {item.itemCount} item
                  {item.itemCount === 1 ? "" : "s"} ·{" "}
                  <span className="text-ink font-medium">
                    {formatPrice(item.totalCents)}
                  </span>
                </p>
              </div>

              <AdminForm
                action={updateOrderStatusAction}
                submitLabel="Update"
                pendingLabel="Saving…"
                className="flex flex-wrap items-center gap-2"
              >
                <input type="hidden" name="id" value={item.id} />
                <label htmlFor={`status-${item.id}`} className="sr-only">
                  Order status for {item.id.slice(0, 8)}
                </label>
                <select
                  id={`status-${item.id}`}
                  name="status"
                  defaultValue={item.status}
                  className="w-40"
                >
                  {ORDER_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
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
