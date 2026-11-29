import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Photo } from "@/components/photo";
import { featuredProducts, formatPrice } from "@/lib/catalog";

/* ---------- Static generation ------------------------------------------- */

export const instant = false;

export function generateStaticParams() {
  return featuredProducts.map((p) => ({ slug: p.slug }));
}

/* ---------- Dynamic metadata -------------------------------------------- */

export async function generateMetadata(
  props: PageProps<"/products/[slug]">
): Promise<Metadata> {
  const { slug } = await props.params;
  const product = featuredProducts.find((p) => p.slug === slug);

  if (!product) {
    return { title: "Product not found — Atelier" };
  }

  return {
    title: `${product.name} — Atelier`,
    description: `Shop the ${product.name} from Atelier. ${product.category}. ${formatPrice(product.priceCents)}.`,
  };
}

/* ---------- Helpers ------------------------------------------------------ */

/** Products in the same category, excluding the current one (max 4). */
function getRelated(slug: string, category: string) {
  return featuredProducts
    .filter((p) => p.slug !== slug && p.category === category)
    .slice(0, 4);
}

const zoom =
  "transition-transform duration-700 ease-(--ease-luxe) group-hover:scale-[1.04] motion-reduce:transform-none";

/* ---------- Page --------------------------------------------------------- */

export default async function ProductPage(
  props: PageProps<"/products/[slug]">
) {
  const { slug } = await props.params;
  const product = featuredProducts.find((p) => p.slug === slug);

  if (!product) {
    notFound();
  }

  const related = getRelated(product.slug, product.category);

  return (
    <main>
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="container-page pt-6 pb-4">
        <ol className="flex items-center gap-2 label-caps text-ink-mute">
          <li>
            <Link href="/" className="link-quiet hover:text-ink">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/products" className="link-quiet hover:text-ink">
              Shop
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-ink">
            {product.name}
          </li>
        </ol>
      </nav>

      {/* Product detail: image + info */}
      <section className="container-page pb-(--section-space)">
        <div className="grid gap-(--grid-gap) md:grid-cols-2 lg:gap-16">
          {/* Image */}
          <div className="frame-product">
            <Photo
              image={product.image}
              sizes="(min-width: 1024px) 50vw, 100vw"
              priority
            />
            {product.isNew && (
              <span className="label-caps bg-paper absolute left-4 top-4 px-2.5 py-1.5">
                New
              </span>
            )}
          </div>

          {/* Info */}
          <div className="flex flex-col justify-center">
            <div
              className="stack"
              style={{ "--stack": "1.25rem" } as React.CSSProperties}
            >
              <p className="eyebrow text-ink-mute">{product.category}</p>

              <h1 className="display-md">{product.name}</h1>

              <p className="text-base text-ink-soft">
                {formatPrice(product.priceCents)}
              </p>

              <p className="text-base text-ink-soft max-w-md leading-relaxed">
                Crafted from the finest materials with meticulous attention to
                detail. This piece is designed to become a lasting part of your
                wardrobe — worn season after season, only getting better with
                time.
              </p>

              {/* Divider */}
              <hr className="border-hairline" />

              {/* Add to bag */}
              <button className="btn btn-primary btn-block mt-2">
                Add to bag — {formatPrice(product.priceCents)}
              </button>

              {/* Shipping note */}
              <p className="label-caps text-ink-mute text-center">
                Complimentary shipping &amp; returns
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* You may also like */}
      {related.length > 0 && (
        <section
          aria-labelledby="related-title"
          className="border-t-hairline section-y"
        >
          <div className="container-page">
            <h2 id="related-title" className="eyebrow mb-8">
              You may also like
            </h2>

            <ul className="product-grid">
              {related.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={`/products/${p.slug}`}
                    className="group block"
                  >
                    <div className="frame-product">
                      <Photo
                        image={p.image}
                        sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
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
                      style={
                        { "--stack": "0.25rem" } as React.CSSProperties
                      }
                    >
                      <p className="label-caps text-ink-mute">
                        {p.category}
                      </p>
                      <p className="product-card__name">{p.name}</p>
                      <p className="product-card__price">
                        {formatPrice(p.priceCents)}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </main>
  );
}
