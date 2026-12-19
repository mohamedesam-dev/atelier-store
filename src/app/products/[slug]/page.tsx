import { ProductCard } from "@/components/product-card";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Photo } from "@/components/photo";
import { formatPrice, photoUrl } from "@/lib/catalog";
import { pageMeta, origin } from "@/lib/seo";
import { catalog } from "@/lib/store";
import { AddToBag } from "@/components/bag";

/* ---------- Dynamic metadata -------------------------------------------- */

export async function generateMetadata(
  props: PageProps<"/products/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const { products } = await catalog();
  const product = products.find((p) => p.slug === decodeURIComponent(slug));

  if (!product) {
    return { title: "Product not found — Atelier" };
  }

  return pageMeta(
    "/products/" + slug,
    product.name + " — Atelier",
    product.description || product.name,
    product.image?.id,
  );
}

/* ---------- Page --------------------------------------------------------- */

export default async function ProductPage(
  props: PageProps<"/products/[slug]">,
) {
  const { slug } = await props.params;
  const { products } = await catalog();
  const product = products.find((p) => p.slug === decodeURIComponent(slug));

  if (!product) {
    notFound();
  }

  const related = products
    .filter(
      (p) => p.categorySlug === product.categorySlug && p.slug !== product.slug,
    )
    .slice(0, 4);
  const image = product.image && photoUrl(product.image.id);
  const structured = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    category: product.category,
    image: image ? new URL(image, origin).href : undefined,
    url: origin + "/products/" + encodeURIComponent(product.slug),
  };

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structured).replace(/</g, "\\u003c"),
        }}
      />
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
                {product.description}
              </p>

              {/* Divider */}
              <hr className="border-hairline" />

              {/* Add to bag */}
              <AddToBag
                slug={product.slug}
                stock={product.stock}
                price={formatPrice(product.priceCents)}
              />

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
                <ProductCard key={p.slug} product={p} />
              ))}
            </ul>
          </div>
        </section>
      )}
    </main>
  );
}
