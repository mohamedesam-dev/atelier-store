import Link from "next/link";
import { Photo } from "./photo";
import { formatPrice, type FeaturedProduct } from "@/lib/catalog";

const zoom =
  "transition-transform duration-700 ease-(--ease-luxe) group-hover:scale-[1.04] motion-reduce:transform-none";

export function ProductCard({
  product: p,
  priority = false,
}: {
  product: FeaturedProduct;
  priority?: boolean;
}) {
  return (
    <li>
      <Link
        href={`/products/${encodeURIComponent(p.slug)}`}
        className="group block"
      >
        <div className="frame-product">
          <Photo
            image={p.image}
            sizes="(min-width: 1680px) 300px, (min-width: 1600px) 20vw, (min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
            className={zoom}
            priority={priority}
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
          <p className="product-card__price">{formatPrice(p.priceCents)}</p>
        </div>
      </Link>
    </li>
  );
}
