import Link from "next/link";
import { getAdminNewsletter } from "@/lib/admin-queries";
import { formatShortDate } from "@/lib/admin-validation";
import { deleteNewsletterAction } from "@/app/admin/actions";
import { AdminForm } from "@/components/admin-feedback";

export default async function AdminNewsletterPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const [{ q = "" }, subscribers] = await Promise.all([
    searchParams,
    getAdminNewsletter(),
  ]);

  const query = q.trim().toLowerCase();
  const filtered = query
    ? subscribers.filter((item) => item.email.toLowerCase().includes(query))
    : subscribers;

  return (
    <div className="stack" style={{ "--stack": "2rem" } as React.CSSProperties}>
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="display-sm">Newsletter</h2>
          <p className="mt-1 text-xs text-ink-soft">
            {subscribers.length} saved subscription request
            {subscribers.length === 1 ? "" : "s"}.
          </p>
        </div>
        <form method="get" className="flex flex-wrap items-center gap-2">
          <label htmlFor="newsletter-search" className="sr-only">
            Search subscribers
          </label>
          <input
            id="newsletter-search"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Filter by email"
            className="w-60 max-w-full"
          />
          <button type="submit" className="btn btn-sm">
            Filter
          </button>
          {q && (
            <Link href="/admin/newsletter" className="link-nav px-2">
              Clear
            </Link>
          )}
        </form>
      </section>

      {filtered.length === 0 ? (
        <div className="border-hairline p-8 bg-stone-50">
          <p className="text-sm text-ink-soft">
            No newsletter subscribers matched your filter.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto border-hairline">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b-hairline bg-stone-50">
                <th className="p-4 label-caps text-ink-mute">Email</th>
                <th className="p-4 label-caps text-ink-mute">Requested</th>
                <th className="p-4 text-right label-caps text-ink-mute">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((subscriber) => (
                <tr
                  key={subscriber.email}
                  className="border-b-hairline last:border-b-0 bg-paper"
                >
                  <td className="p-4 text-sm">{subscriber.email}</td>
                  <td className="p-4 text-xs text-ink-soft whitespace-nowrap">
                    {formatShortDate(subscriber.requestedAt)}
                  </td>
                  <td className="p-4 text-right">
                    <AdminForm
                      action={deleteNewsletterAction}
                      submitLabel="Remove"
                      pendingLabel="Removing…"
                      submitClassName="btn btn-sm border-danger text-danger hover:bg-danger hover:text-paper"
                      className="inline-flex justify-end"
                    >
                      <input
                        type="hidden"
                        name="email"
                        value={subscriber.email}
                      />
                    </AdminForm>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
