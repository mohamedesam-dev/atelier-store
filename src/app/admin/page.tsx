import Link from "next/link";
import { getAdminOverview } from "@/lib/admin-queries";
import { formatPrice } from "@/lib/catalog";
import { formatShortDate } from "@/lib/admin-validation";
import { StatusBadge } from "@/components/admin-feedback";

export default async function AdminOverviewPage() {
  const { stats, recentOrders, lowStockProducts } = await getAdminOverview();

  const metrics = [
    {
      label: "Paid revenue",
      value: formatPrice(stats.revenueCents),
      detail: `${stats.orderCount} total orders`,
    },
    {
      label: "Pending orders",
      value: String(stats.pendingOrderCount),
      detail: "Awaiting fulfillment",
    },
    {
      label: "Active products",
      value: String(stats.productCount),
      detail: `${stats.categoryCount} categories`,
    },
    {
      label: "Low stock alerts",
      value: String(stats.lowStockCount),
      detail: `${stats.outOfStockCount} out of stock`,
    },
    {
      label: "Customers",
      value: String(stats.customerCount),
      detail: "Registered accounts",
    },
    {
      label: "Newsletter",
      value: String(stats.newsletterCount),
      detail: "Saved requests",
    },
  ];

  return (
    <div className="stack" style={{ "--stack": "2.5rem" } as React.CSSProperties}>
      <section aria-labelledby="metrics-heading">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <h2 id="metrics-heading" className="display-sm">
            Overview
          </h2>
          <div className="flex flex-wrap gap-3">
            <Link href="/admin/products" className="btn btn-primary btn-sm">
              Manage products
            </Link>
            <Link href="/admin/orders" className="btn btn-sm">
              Review orders
            </Link>
          </div>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 border-t border-l border-hairline">
          {metrics.map((metric) => (
            <div
              key={metric.label}
              className="border-r border-b border-hairline p-6 bg-paper"
            >
              <dt className="eyebrow text-ink-mute">{metric.label}</dt>
              <dd className="display-sm mt-3">{metric.value}</dd>
              <p className="mt-1 text-xs text-ink-soft">{metric.detail}</p>
            </div>
          ))}
        </dl>
      </section>

      <div className="grid gap-8 xl:grid-cols-2">
        <section aria-labelledby="recent-orders-heading" className="border-hairline p-6">
          <div className="flex items-center justify-between gap-4 border-b-hairline pb-4">
            <h2 id="recent-orders-heading" className="text-xl">
              Recent orders
            </h2>
            <Link href="/admin/orders" className="link-nav">
              View all
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="py-8 text-sm text-ink-soft">
              No orders have been placed yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b-hairline">
                    <th className="py-3 pr-4 label-caps text-ink-mute">Customer</th>
                    <th className="py-3 pr-4 label-caps text-ink-mute">Status</th>
                    <th className="py-3 pr-4 label-caps text-ink-mute">Date</th>
                    <th className="py-3 text-right label-caps text-ink-mute">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((item) => (
                    <tr key={item.id} className="border-b-hairline last:border-b-0">
                      <td className="py-3 pr-4">
                        <p className="text-xs font-medium">{item.customerName}</p>
                        <p className="text-xs text-ink-mute">{item.customerEmail}</p>
                      </td>
                      <td className="py-3 pr-4">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="py-3 pr-4 text-xs text-ink-soft whitespace-nowrap">
                        {formatShortDate(item.createdAt)}
                      </td>
                      <td className="py-3 text-right text-xs whitespace-nowrap">
                        {formatPrice(item.totalCents)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section aria-labelledby="low-stock-heading" className="border-hairline p-6">
          <div className="flex items-center justify-between gap-4 border-b-hairline pb-4">
            <h2 id="low-stock-heading" className="text-xl">
              Inventory watch
            </h2>
            <Link href="/admin/products" className="link-nav">
              Restock
            </Link>
          </div>
          {lowStockProducts.length === 0 ? (
            <p className="py-8 text-sm text-ink-soft">
              All products are comfortably stocked.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b-hairline">
                    <th className="py-3 pr-4 label-caps text-ink-mute">Product</th>
                    <th className="py-3 pr-4 label-caps text-ink-mute">Price</th>
                    <th className="py-3 text-right label-caps text-ink-mute">Stock</th>
                  </tr>
                </thead>
                <tbody>
                  {lowStockProducts.map((item) => (
                    <tr key={item.id} className="border-b-hairline last:border-b-0">
                      <td className="py-3 pr-4">
                        <p className="text-xs font-medium">{item.name}</p>
                        <p className="text-xs text-ink-mute">{item.slug}</p>
                      </td>
                      <td className="py-3 pr-4 text-xs text-ink-soft whitespace-nowrap">
                        {formatPrice(item.priceCents)}
                      </td>
                      <td className="py-3 text-right whitespace-nowrap">
                        <span
                          className={`text-xs font-medium ${
                            item.stock === 0 ? "text-danger" : "text-ink"
                          }`}
                        >
                          {item.stock} left
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
