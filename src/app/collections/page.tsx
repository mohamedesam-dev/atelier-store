import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { catalog } from "@/lib/store";
import { Photo } from "@/components/photo";

export const metadata: Metadata = pageMeta(
  "/collections",
  "Collections — Atelier",
  "Shop Atelier by category.",
);

const zoom =
  "transition-transform duration-700 ease-(--ease-luxe) group-hover:scale-[1.04] motion-reduce:transform-none";

async function Categories() {
  const { products, categories } = await catalog();
  const rows = categories.map((c) => {
    const items = products.filter((p) => p.categorySlug === c.slug);
    const image = c.image ?? items.find((p) => p.image)?.image;
    return { ...c, image, pieces: items.length };
  });

  return (
    <>
      <div className="border-b-hairline pb-8">
        <h1 className="display-md">Collections</h1>
        <p className="eyebrow mt-3 text-ink-mute">
          {rows.length} {rows.length === 1 ? "category" : "categories"}
        </p>
      </div>

      <div className="pt-10">
        {rows.length > 0 ? (
          <ul className="grid grid-cols-2 gap-(--grid-gap) lg:grid-cols-4">
            {rows.map((c) => {
              return (
                <li key={c.slug}>
                  <Link href={c.href} className="group block">
                    <div className="frame-product">
                      {c.image && (
                        <Photo
                          image={c.image}
                          sizes="(min-width: 1024px) 25vw, 50vw"
                          className={zoom}
                        />
                      )}
                    </div>
                    <p className="link-nav mt-4">{c.label}</p>
                    <p className="label-caps mt-1 text-ink-mute">
                      {c.pieces} {c.pieces === 1 ? "piece" : "pieces"}
                    </p>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <p className="display-sm mb-4">No collections yet</p>
            <Link href="/products" className="btn">
              View all products
            </Link>
          </div>
        )}
      </div>
    </>
  );
}

function CategoriesSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="border-b-hairline pb-8">
        <div className="h-10 w-48 bg-stone-100" />
      </div>
      <div className="grid grid-cols-2 gap-(--grid-gap) pt-10 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i}>
            <div className="frame-product bg-stone-100" />
            <div className="mt-4 h-4 w-24 bg-stone-100" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function CollectionsPage() {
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
              Collections
            </li>
          </ol>
        </nav>

        <Suspense fallback={<CategoriesSkeleton />}>
          <Categories />
        </Suspense>
      </section>
    </main>
  );
}
