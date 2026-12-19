import { ProductCard } from "@/components/product-card";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Photo } from "@/components/photo";
import { pageMeta } from "@/lib/seo";
import { getCollectionBySlug } from "@/lib/store";

/* ---------- Dynamic metadata -------------------------------------------- */

export async function generateMetadata(
  props: PageProps<"/collections/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const collection = await getCollectionBySlug(decodeURIComponent(slug));

  if (!collection) {
    return { title: "Collection not found — Atelier" };
  }

  return pageMeta(
    "/collections/" + slug,
    collection.title + " — Atelier",
    collection.description,
    collection.image?.id,
  );
}

/* ---------- Page --------------------------------------------------------- */

export default async function CollectionPage(
  props: PageProps<"/collections/[slug]">,
) {
  const { slug } = await props.params;
  const collection = await getCollectionBySlug(decodeURIComponent(slug));

  if (!collection) {
    notFound();
  }

  const { title, products, image } = collection;

  return (
    <main>
      {/* Hero banner */}
      {image && (
        <section className="relative text-paper">
          <div className="relative w-full h-[clamp(12rem,33.33vw,28rem)] overflow-hidden bg-stone-50">
            <Photo image={image} sizes="100vw" priority />
          </div>
          <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/75 via-black/45 to-transparent">
            <div className="container-page pb-8 md:pb-12">
              <h1 className="display-md">{title}</h1>
              <p className="eyebrow mt-3 text-paper/80">
                {products.length} {products.length === 1 ? "piece" : "pieces"}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Text-only header when there's no hero image */}
      {!image && (
        <section className="container-page pt-10 pb-6 md:pt-16 md:pb-8">
          <h1 className="display-md">{title}</h1>
          <p className="eyebrow mt-3 text-ink-mute">
            {products.length} {products.length === 1 ? "piece" : "pieces"}
          </p>
        </section>
      )}

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="container-page pt-6 pb-2">
        <ol className="flex items-center gap-2 label-caps text-ink-mute">
          <li>
            <Link href="/" className="link-quiet hover:text-ink">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-ink">
            {title}
          </li>
        </ol>
      </nav>

      {/* Product grid */}
      <section className="container-page section-y">
        {products.length > 0 ? (
          <ul className="product-grid">
            {products.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <p className="display-sm mb-4">No pieces yet</p>
            <p className="text-ink-soft text-base max-w-sm mb-8">
              This collection is being curated. Check back soon or explore our
              other collections.
            </p>
            <Link href="/" className="btn">
              Back to shop
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
