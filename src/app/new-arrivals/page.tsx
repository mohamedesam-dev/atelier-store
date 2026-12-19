import { ProductCard } from "@/components/product-card";
import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { catalog } from "@/lib/store";

export const metadata: Metadata = pageMeta(
  "/new-arrivals",
  "New Arrivals — Atelier",
  "The latest pieces added to Atelier.",
);

const LIMIT = 12;

async function NewArrivals() {
  const products = (await catalog()).products.slice(-LIMIT).reverse();

  return (
    <>
      <div className="border-b-hairline pb-8">
        <h1 className="display-md">New Arrivals</h1>
        <p className="eyebrow mt-3 text-ink-mute">
          {products.length} {products.length === 1 ? "piece" : "pieces"}
        </p>
      </div>

      <div className="pt-10">
        {products.length > 0 ? (
          <ul className="product-grid">
            {products.map((p, i) => (
              <ProductCard key={p.slug} product={p} priority={i === 0} />
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <p className="display-sm mb-4">Nothing new yet</p>
            <p className="text-ink-soft text-base max-w-sm mb-8">
              New pieces are on their way. Browse the full collection in the
              meantime.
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

function NewArrivalsSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="border-b-hairline pb-8">
        <div className="h-10 w-48 bg-stone-100" />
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

export default function NewArrivalsPage() {
  return (
    <main>
      <section className="container-page pt-10 pb-(--section-space)">
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex items-center gap-2 label-caps text-ink-mute">
            <li>
              <Link href="/" className="link-quiet hover:text-ink">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-ink">
              New Arrivals
            </li>
          </ol>
        </nav>

        <Suspense fallback={<NewArrivalsSkeleton />}>
          <NewArrivals />
        </Suspense>
      </section>
    </main>
  );
}
