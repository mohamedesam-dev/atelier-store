import Link from "next/link";
import { getAdminCategories, getAdminProducts } from "@/lib/admin-queries";
import { formatPrice } from "@/lib/catalog";
import { LOW_STOCK_THRESHOLD } from "@/lib/admin-validation";
import {
  createProductAction,
  deleteProductAction,
  updateProductAction,
} from "@/app/admin/actions";
import { AdminForm, StatusBadge } from "@/components/admin-feedback";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const [{ q = "" }, products, categories] = await Promise.all([
    searchParams,
    getAdminProducts(),
    getAdminCategories(),
  ]);

  const query = q.trim().toLowerCase();
  const filtered = query
    ? products.filter((item) =>
        `${item.name} ${item.slug} ${item.categoryLabel}`
          .toLowerCase()
          .includes(query),
      )
    : products;

  return (
    <div className="stack" style={{ "--stack": "2.5rem" } as React.CSSProperties}>
      <section aria-labelledby="products-heading">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="products-heading" className="display-sm">
              Products
            </h2>
            <p className="mt-1 text-xs text-ink-soft">
              {products.length} catalog pieces across {categories.length}{" "}
              categories.
            </p>
          </div>
          <form method="get" className="flex flex-wrap items-center gap-2">
            <label htmlFor="product-search" className="sr-only">
              Search products
            </label>
            <input
              id="product-search"
              name="q"
              type="search"
              defaultValue={q}
              placeholder="Filter by name, slug, or category"
              className="w-64 max-w-full"
            />
            <button type="submit" className="btn btn-sm">
              Filter
            </button>
            {q && (
              <Link href="/admin/products" className="link-nav px-2">
                Clear
              </Link>
            )}
          </form>
        </div>
      </section>

      <section aria-labelledby="new-product-heading" className="border-hairline p-6 bg-stone-50">
        <h3 id="new-product-heading" className="text-xl mb-4">
          Add product
        </h3>
        <AdminForm
          action={createProductAction}
          submitLabel="Create product"
          className="stack"
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="stack" style={{ "--stack": "0.375rem" } as React.CSSProperties}>
              <span className="label-caps text-ink-mute">Name</span>
              <input name="name" required maxLength={140} placeholder="Cashmere Wrap Coat" />
            </label>
            <label className="stack" style={{ "--stack": "0.375rem" } as React.CSSProperties}>
              <span className="label-caps text-ink-mute">Slug (optional)</span>
              <input name="slug" maxLength={80} placeholder="cashmere-wrap-coat" />
            </label>
            <label className="stack" style={{ "--stack": "0.375rem" } as React.CSSProperties}>
              <span className="label-caps text-ink-mute">Category</span>
              <select name="categoryId" defaultValue="">
                <option value="">Unassigned</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="stack" style={{ "--stack": "0.375rem" } as React.CSSProperties}>
              <span className="label-caps text-ink-mute">Price (USD)</span>
              <input
                name="price"
                required
                inputMode="decimal"
                placeholder="450.00"
              />
            </label>
            <label className="stack" style={{ "--stack": "0.375rem" } as React.CSSProperties}>
              <span className="label-caps text-ink-mute">Stock</span>
              <input
                name="stock"
                type="number"
                min={0}
                required
                defaultValue={0}
              />
            </label>
            <label className="stack" style={{ "--stack": "0.375rem" } as React.CSSProperties}>
              <span className="label-caps text-ink-mute">Unsplash Photo ID</span>
              <input name="imageUrl" placeholder="1551028719-00167b16eac5" />
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="stack" style={{ "--stack": "0.375rem" } as React.CSSProperties}>
              <span className="label-caps text-ink-mute">Image Alt Text</span>
              <input name="imageAlt" maxLength={200} placeholder="Describe the garment" />
            </label>
            <label className="flex items-center gap-3 self-end py-3 cursor-pointer">
              <input
                type="checkbox"
                name="isNew"
                className="w-4 h-4 accent-ink"
              />
              <span className="label-caps">Mark as New Arrival</span>
            </label>
          </div>
          <label className="stack" style={{ "--stack": "0.375rem" } as React.CSSProperties}>
            <span className="label-caps text-ink-mute">Description</span>
            <textarea name="description" rows={2} maxLength={1500} />
          </label>
        </AdminForm>
      </section>

      <section aria-labelledby="catalog-table-heading">
        <h3 id="catalog-table-heading" className="sr-only">
          Product catalog
        </h3>
        {filtered.length === 0 ? (
          <p className="border-hairline p-8 text-sm text-ink-soft">
            No products matched your filter.
          </p>
        ) : (
          <div className="divide-hairline border-hairline">
            {filtered.map((item) => (
              <details key={item.id} className="group bg-paper">
                <summary className="list-none cursor-pointer p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 hover:bg-stone-50 transition-colors">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-sm font-medium">{item.name}</span>
                      {item.isNew && <StatusBadge status="paid" />}
                      {item.stock <= LOW_STOCK_THRESHOLD && (
                        <StatusBadge status="low" />
                      )}
                    </div>
                    <p className="mt-1 text-xs text-ink-mute">
                      {item.categoryLabel} · {item.slug}
                    </p>
                  </div>
                  <div className="flex items-center gap-6 text-xs">
                    <span className="text-ink-soft">
                      Stock: <strong className="text-ink">{item.stock}</strong>
                    </span>
                    <span className="font-medium min-w-[4.5rem] text-right">
                      {formatPrice(item.priceCents)}
                    </span>
                    <span className="label-caps text-ink-mute group-open:text-ink">
                      Edit
                    </span>
                  </div>
                </summary>

                <div className="border-t-hairline p-5 bg-stone-50 stack" style={{ "--stack": "1.25rem" } as React.CSSProperties}>
                  <AdminForm
                    action={updateProductAction}
                    submitLabel="Save changes"
                    className="stack"
                  >
                    <input type="hidden" name="id" value={item.id} />
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      <label className="stack" style={{ "--stack": "0.375rem" } as React.CSSProperties}>
                        <span className="label-caps text-ink-mute">Name</span>
                        <input name="name" required maxLength={140} defaultValue={item.name} />
                      </label>
                      <label className="stack" style={{ "--stack": "0.375rem" } as React.CSSProperties}>
                        <span className="label-caps text-ink-mute">Slug</span>
                        <input name="slug" required maxLength={80} defaultValue={item.slug} />
                      </label>
                      <label className="stack" style={{ "--stack": "0.375rem" } as React.CSSProperties}>
                        <span className="label-caps text-ink-mute">Category</span>
                        <select name="categoryId" defaultValue={item.categoryId ?? ""}>
                          <option value="">Unassigned</option>
                          {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                              {cat.label}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="stack" style={{ "--stack": "0.375rem" } as React.CSSProperties}>
                        <span className="label-caps text-ink-mute">Price (USD)</span>
                        <input
                          name="price"
                          required
                          inputMode="decimal"
                          defaultValue={(item.priceCents / 100).toFixed(2)}
                        />
                      </label>
                      <label className="stack" style={{ "--stack": "0.375rem" } as React.CSSProperties}>
                        <span className="label-caps text-ink-mute">Stock</span>
                        <input
                          name="stock"
                          type="number"
                          min={0}
                          required
                          defaultValue={item.stock}
                        />
                      </label>
                      <label className="stack" style={{ "--stack": "0.375rem" } as React.CSSProperties}>
                        <span className="label-caps text-ink-mute">Unsplash Photo ID</span>
                        <input name="imageUrl" defaultValue={item.imageUrl ?? ""} />
                      </label>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="stack" style={{ "--stack": "0.375rem" } as React.CSSProperties}>
                        <span className="label-caps text-ink-mute">Image Alt Text</span>
                        <input name="imageAlt" maxLength={200} defaultValue={item.imageAlt} />
                      </label>
                      <label className="flex items-center gap-3 self-end py-3 cursor-pointer">
                        <input
                          type="checkbox"
                          name="isNew"
                          defaultChecked={item.isNew}
                          className="w-4 h-4 accent-ink"
                        />
                        <span className="label-caps">New Arrival</span>
                      </label>
                    </div>
                    <label className="stack" style={{ "--stack": "0.375rem" } as React.CSSProperties}>
                      <span className="label-caps text-ink-mute">Description</span>
                      <textarea
                        name="description"
                        rows={2}
                        maxLength={1500}
                        defaultValue={item.description}
                      />
                    </label>
                  </AdminForm>

                  <div className="border-t-hairline pt-4 flex flex-wrap items-center justify-between gap-4">
                    <Link
                      href={`/products/${encodeURIComponent(item.slug)}`}
                      className="link text-xs"
                    >
                      View on storefront
                    </Link>
                    <AdminForm
                      action={deleteProductAction}
                      submitLabel="Delete product"
                      pendingLabel="Deleting…"
                      submitClassName="btn btn-sm border-danger text-danger hover:bg-danger hover:text-paper"
                    >
                      <input type="hidden" name="id" value={item.id} />
                    </AdminForm>
                  </div>
                </div>
              </details>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
