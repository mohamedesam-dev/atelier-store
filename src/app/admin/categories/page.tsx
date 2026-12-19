import Link from "next/link";
import { getAdminCategories } from "@/lib/admin-queries";
import {
  createCategoryAction,
  deleteCategoryAction,
  updateCategoryAction,
} from "@/app/admin/actions";
import { AdminForm } from "@/components/admin-feedback";

export default async function AdminCategoriesPage() {
  const categories = await getAdminCategories();

  return (
    <div className="stack" style={{ "--stack": "2.5rem" } as React.CSSProperties}>
      <section>
        <h2 className="display-sm">Categories</h2>
        <p className="mt-1 text-xs text-ink-soft">
          Organize storefront collections and display ordering.
        </p>
      </section>

      <section aria-labelledby="new-category-heading" className="border-hairline p-6 bg-stone-50">
        <h3 id="new-category-heading" className="text-xl mb-4">
          Add category
        </h3>
        <AdminForm
          action={createCategoryAction}
          submitLabel="Create category"
          className="stack"
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="stack" style={{ "--stack": "0.375rem" } as React.CSSProperties}>
              <span className="label-caps text-ink-mute">Label</span>
              <input name="label" required maxLength={80} placeholder="Accessories" />
            </label>
            <label className="stack" style={{ "--stack": "0.375rem" } as React.CSSProperties}>
              <span className="label-caps text-ink-mute">Slug (optional)</span>
              <input name="slug" maxLength={80} placeholder="accessories" />
            </label>
            <label className="stack" style={{ "--stack": "0.375rem" } as React.CSSProperties}>
              <span className="label-caps text-ink-mute">Sort order</span>
              <input name="sortOrder" type="number" min={0} defaultValue={categories.length + 1} />
            </label>
            <label className="stack" style={{ "--stack": "0.375rem" } as React.CSSProperties}>
              <span className="label-caps text-ink-mute">Unsplash Photo ID</span>
              <input name="imageUrl" placeholder="Optional tile image ID" />
            </label>
            <label className="stack sm:col-span-2" style={{ "--stack": "0.375rem" } as React.CSSProperties}>
              <span className="label-caps text-ink-mute">Image Alt Text</span>
              <input name="imageAlt" maxLength={200} placeholder="Describe the category image" />
            </label>
          </div>
        </AdminForm>
      </section>

      <section aria-labelledby="category-list-heading">
        <h3 id="category-list-heading" className="sr-only">
          Existing categories
        </h3>
        <div className="divide-hairline border-hairline">
          {categories.map((cat) => (
            <details key={cat.id} className="group bg-paper">
              <summary className="list-none cursor-pointer p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 hover:bg-stone-50 transition-colors">
                <div>
                  <span className="text-sm font-medium">{cat.label}</span>
                  <p className="mt-1 text-xs text-ink-mute">
                    /{cat.slug} · Order {cat.sortOrder}
                  </p>
                </div>
                <div className="flex items-center gap-6 text-xs">
                  <span className="text-ink-soft">
                    {cat.productCount} product{cat.productCount === 1 ? "" : "s"}
                  </span>
                  <span className="label-caps text-ink-mute group-open:text-ink">
                    Edit
                  </span>
                </div>
              </summary>

              <div className="border-t-hairline p-5 bg-stone-50 stack" style={{ "--stack": "1.25rem" } as React.CSSProperties}>
                <AdminForm
                  action={updateCategoryAction}
                  submitLabel="Save category"
                  className="stack"
                >
                  <input type="hidden" name="id" value={cat.id} />
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <label className="stack" style={{ "--stack": "0.375rem" } as React.CSSProperties}>
                      <span className="label-caps text-ink-mute">Label</span>
                      <input name="label" required maxLength={80} defaultValue={cat.label} />
                    </label>
                    <label className="stack" style={{ "--stack": "0.375rem" } as React.CSSProperties}>
                      <span className="label-caps text-ink-mute">Slug</span>
                      <input name="slug" required maxLength={80} defaultValue={cat.slug} />
                    </label>
                    <label className="stack" style={{ "--stack": "0.375rem" } as React.CSSProperties}>
                      <span className="label-caps text-ink-mute">Sort order</span>
                      <input name="sortOrder" type="number" min={0} defaultValue={cat.sortOrder} />
                    </label>
                    <label className="stack" style={{ "--stack": "0.375rem" } as React.CSSProperties}>
                      <span className="label-caps text-ink-mute">Unsplash Photo ID</span>
                      <input name="imageUrl" defaultValue={cat.imageUrl ?? ""} />
                    </label>
                    <label className="stack sm:col-span-2" style={{ "--stack": "0.375rem" } as React.CSSProperties}>
                      <span className="label-caps text-ink-mute">Image Alt Text</span>
                      <input name="imageAlt" maxLength={200} defaultValue={cat.imageAlt ?? ""} />
                    </label>
                  </div>
                </AdminForm>

                <div className="border-t-hairline pt-4 flex flex-wrap items-center justify-between gap-4">
                  <Link
                    href={`/collections/${encodeURIComponent(cat.slug)}`}
                    className="link text-xs"
                  >
                    View collection
                  </Link>
                  <AdminForm
                    action={deleteCategoryAction}
                    submitLabel="Delete category"
                    pendingLabel="Deleting…"
                    submitClassName="btn btn-sm border-danger text-danger hover:bg-danger hover:text-paper"
                  >
                    <input type="hidden" name="id" value={cat.id} />
                  </AdminForm>
                </div>
              </div>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
