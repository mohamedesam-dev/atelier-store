import { ProductCard } from "@/components/product-card";
import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { catalog } from "@/lib/store";
import { pageMeta } from "@/lib/seo";
import { filterProducts } from "@/lib/catalog";

export const metadata: Metadata = pageMeta(
  "/products",
  "All Products — Atelier",
  "Browse the complete collection of pieces crafted by Atelier.",
);

async function ProductCatalog({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const [{ products: all, categories }, params] = await Promise.all([
    catalog(),
    searchParams,
  ]);
  const filterCategories = [
    { label: "All", value: "all" },
    ...categories.map((c) => ({ label: c.label, value: c.slug })),
  ];
  const currentCategory =
    typeof params.category === "string" ? params.category.toLowerCase() : "all";
  const currentSort =
    typeof params.sort === "string" &&
    ["price-asc", "price-desc", "new"].includes(params.sort)
      ? params.sort
      : "featured";
  const query =
    typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const products = filterProducts(all, currentCategory, currentSort, query);

  return (
    <>
      {/* Category filter pills and count */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b-hairline pb-8">
        <div>
          <h1 className="display-md">The Collection</h1>
          <p className="eyebrow mt-3 text-ink-mute">
            {products.length} {products.length === 1 ? "piece" : "pieces"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {filterCategories.map((cat) => {
            const isActive = currentCategory === cat.value;
            const filters = new URLSearchParams();
            if (cat.value !== "all") filters.set("category", cat.value);
            if (currentSort !== "featured") filters.set("sort", currentSort);
            if (query) filters.set("q", query);
            const href = "/products" + (filters.size ? "?" + filters : "");

            return (
              <Link
                key={cat.value}
                aria-current={isActive ? "page" : undefined}
                href={href}
                className={`btn btn-sm ${
                  isActive ? "btn-primary" : "hover:bg-stone-50"
                }`}
              >
                {cat.label}
              </Link>
            );
          })}
        </div>
      </div>

      <form
        action="/products"
        className="flex flex-wrap items-center gap-3 mt-4"
        key={currentSort}
      >
        {currentCategory !== "all" && (
          <input type="hidden" name="category" value={currentCategory} />
        )}
        {query && (
          <>
            <p>Results for “{query}”</p>
            <input type="hidden" name="q" value={query} />
          </>
        )}
        <label htmlFor="sort" className="label-caps">
          Sort by
        </label>
        <select
          id="sort"
          name="sort"
          className="w-auto p-2"
          defaultValue={currentSort}
        >
          <option value="featured">Featured</option>
          <option value="price-asc">Price, low to high</option>
          <option value="price-desc">Price, high to low</option>
          <option value="new">New first</option>
        </select>
        <button className="btn btn-sm">Apply</button>
      </form>
      <div className="pt-10">
        {products.length > 0 ? (
          <ul className="product-grid">
            {products.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <p className="display-sm mb-4">No pieces found</p>
            <p className="text-ink-soft text-base max-w-sm mb-8">
              No products match your selection. Browse all pieces instead.
            </p>
            <Link href="/products" className="btn">
              View all products
            </Link>
          </div>
        )}
      </div>
    </>
  );
}

function ProductCatalogSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="border-b-hairline pb-8 flex flex-col md:flex-row justify-between gap-6">
        <div className="h-10 w-48 bg-stone-100" />
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5, 6].map((c) => (
            <div key={c} className="h-10 w-20 bg-stone-100" />
          ))}
        </div>
      </div>
      <div className="product-grid pt-10">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i}>
            <div className="frame-product bg-stone-100" />
            <div className="mt-4 space-y-2">
              <div className="h-3 w-16 bg-stone-100" />
              <div className="h-4 w-32 bg-stone-100" />
              <div className="h-3 w-12 bg-stone-100" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ProductsPage(props: PageProps<"/products">) {
  return (
    <main>
      <section className="container-page pt-10 pb-(--section-space)">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex items-center gap-2 label-caps text-ink-mute">
            <li>
              <Link href="/" className="link-quiet hover:text-ink">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-ink">
              All Products
            </li>
          </ol>
        </nav>

        <Suspense fallback={<ProductCatalogSkeleton />}>
          <ProductCatalog searchParams={props.searchParams} />
        </Suspense>
      </section>
    </main>
  );
}
