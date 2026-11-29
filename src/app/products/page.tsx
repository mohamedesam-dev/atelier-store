import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { Photo } from "@/components/photo";
import { featuredProducts, formatPrice } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "All Products — Atelier",
  description: "Browse the complete collection of pieces crafted by Atelier.",
};

const zoom =
  "transition-transform duration-700 ease-(--ease-luxe) group-hover:scale-[1.04] motion-reduce:transform-none";

const filterCategories = [
  { label: "All", value: "all" },
  { label: "Outerwear", value: "outerwear" },
  { label: "Knitwear", value: "knitwear" },
  { label: "Trousers", value: "trousers" },
  { label: "Tops", value: "tops" },
  { label: "Men", value: "men" },
];

async function ProductCatalog({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const resolvedParams = await searchParams;
  const currentCategory =
    typeof resolvedParams.category === "string"
      ? resolvedParams.category.toLowerCase()
      : "all";

  const currentSort =
    typeof resolvedParams.sort === "string"
      ? resolvedParams.sort
      : "featured";

  // Filter products
  let products =
    currentCategory === "all"
      ? [...featuredProducts]
      : featuredProducts.filter(
          (p) => p.category.toLowerCase() === currentCategory
        );

  // Sort products
  if (currentSort === "price-asc") {
    products.sort((a, b) => a.priceCents - b.priceCents);
  } else if (currentSort === "price-desc") {
    products.sort((a, b) => b.priceCents - a.priceCents);
  } else if (currentSort === "new") {
    products = products
      .filter((p) => p.isNew)
      .concat(products.filter((p) => !p.isNew));
  }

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
            const href =
              cat.value === "all"
                ? "/products"
                : `/products?category=${cat.value}${
                    currentSort !== "featured" ? `&sort=${currentSort}` : ""
                  }`;

            return (
              <Link
                key={cat.value}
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

      {/* Product grid */}
      <div className="pt-10">
        {products.length > 0 ? (
          <ul className="product-grid">
            {products.map((p) => (
              <li key={p.slug}>
                <Link href={`/products/${p.slug}`} className="group block">
                  <div className="frame-product">
                    <Photo
                      image={p.image}
                      sizes="(min-width: 1600px) 20vw, (min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                      className={zoom}
                    />
                    {p.isNew && (
                      <span className="label-caps bg-paper absolute left-3 top-3 px-2 py-1">
                        New
                      </span>
                    )}
                  </div>
                  <div
                    className="stack mt-4"
                    style={{ "--stack": "0.25rem" } as React.CSSProperties}
                  >
                    <p className="label-caps text-ink-mute">{p.category}</p>
                    <p className="product-card__name">{p.name}</p>
                    <p className="product-card__price">
                      {formatPrice(p.priceCents)}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <p className="display-sm mb-4">No pieces found</p>
            <p className="text-ink-soft text-base max-w-sm mb-8">
              No products found in this category. Browse all pieces instead.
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
          {filterCategories.map((c) => (
            <div key={c.value} className="h-10 w-20 bg-stone-100" />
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
