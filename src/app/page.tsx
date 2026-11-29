import Link from "next/link";
import { Photo } from "@/components/photo";
import {
  categories,
  collections,
  featuredProducts,
  formatPrice,
  heroImage,
  storyImage,
} from "@/lib/catalog";

const zoom =
  "transition-transform duration-700 ease-(--ease-luxe) group-hover:scale-[1.04] motion-reduce:transform-none";

export default function Home() {
  return (
    <main>
      {/* 1. Hero: full-bleed editorial image, headline anchored bottom-left */}
      <section aria-labelledby="hero-title" className="relative text-paper">
        <div className="frame-hero">
          <Photo
            image={heroImage}
            sizes="100vw"
            priority
          />
        </div>
        <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/65 via-black/15 to-transparent">
          <div className="container-page pb-10 md:pb-16">
            <p className="eyebrow mb-4">Autumn / Winter</p>
            <h1 id="hero-title" className="display-lg max-w-3xl">
              Made slowly,
              <br />
              worn always
            </h1>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/collections/new"
                className="btn border-paper bg-paper text-ink hover:bg-transparent hover:text-paper"
              >
                Shop the new season
              </Link>
              <Link href="/collections/women" className="btn btn-light">
                Explore women
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured collections: two large editorial tiles */}
      <section aria-labelledby="collections-title" className="section-y">
        <div className="container-page">
          <h2 id="collections-title" className="eyebrow mb-8">
            Featured collections
          </h2>
          <div className="split">
            {collections.map((c) => (
              <Link
                key={c.slug}
                href={`/collections/${c.slug}`}
                className="group relative block text-paper"
              >
                <div className="frame-product">
                  <Photo
                    image={c.image}
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className={zoom}
                  />
                </div>
                <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/75 via-black/15 to-transparent p-6 md:p-10">
                  <p className="eyebrow mb-3">{c.eyebrow}</p>
                  <p className="display-sm mb-5">{c.title}</p>
                  <span className="btn btn-text btn-light self-start">
                    {c.cta}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Product-focused section: curated grid */}
      <section aria-labelledby="products-title" className="pb-(--section-space)">
        <div className="container-page">
          <div className="mb-8 flex items-end justify-between gap-6">
            <h2 id="products-title" className="display-sm">
              Selected for the season
            </h2>
            <Link href="/collections/new" className="link-nav shrink-0">
              View all
            </Link>
          </div>

          <ul className="product-grid">
            {featuredProducts.map((p) => (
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
        </div>
      </section>

      {/* 4. Editorial statement band */}
      <section className="bg-stone-50 section-y" aria-labelledby="story-title">
        <div className="container-narrow grid items-center gap-10 md:grid-cols-2 md:gap-16">
          <div className="frame-product">
            <Photo
              image={storyImage}
              sizes="(min-width: 1152px) 560px, (min-width: 768px) 45vw, 100vw"
            />
          </div>
          <div
            className="stack"
            style={{ "--stack": "1.5rem" } as React.CSSProperties}
          >
            <p className="eyebrow">The atelier</p>
            <h2 id="story-title" className="display-md">
              Quiet pieces, built to last
            </h2>
            <p className="text-ink-soft max-w-md text-base">
              Every piece begins with material and proportion. We work with
              small workshops and keep our collections tight, so what you
              choose stays in your wardrobe for years.
            </p>
            <div>
              <Link href="/about" className="btn">
                Our story
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Shop by category: image tiles */}
      <section aria-labelledby="categories-title" className="section-y">
        <div className="container-page">
          <h2 id="categories-title" className="eyebrow mb-8">
            Shop by category
          </h2>
          <ul className="grid grid-cols-2 gap-(--grid-gap) lg:grid-cols-4">
            {categories.map((c) => (
              <li key={c.href}>
                <Link href={c.href} className="group block">
                  <div className="frame-product">
                    <Photo
                      image={c.image}
                      sizes="(min-width: 1024px) 25vw, 50vw"
                      className={zoom}
                    />
                  </div>
                  <p className="link-nav mt-4">{c.label}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
