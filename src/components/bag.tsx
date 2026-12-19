"use client";
import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { parseBag } from "@/lib/bag";
import { formatPrice, type FeaturedProduct } from "@/lib/catalog";

const key = "atelier-bag-v1";
function subscribe(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener("bagchange", notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener("bagchange", notify);
  };
}
function read() {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function useBag() {
  const bag = parseBag(useSyncExternalStore(subscribe, read, () => null));
  const [message, setMessage] = useState("");
  function change(slug: string, delta: number, stock: number) {
    const current = parseBag(read());
    const qty = Object.hasOwn(current, slug) ? current[slug] : 0;
    const next = Math.max(0, qty + delta);
    if (next > Math.min(stock, 999) && delta > 0) {
      setMessage("You have reached the available quantity.");
      return;
    }
    if (next) current[slug] = next;
    else delete current[slug];
    try {
      localStorage.setItem(key, JSON.stringify(current));
      window.dispatchEvent(new Event("bagchange"));
      setMessage(delta > 0 ? "Added to bag." : "Bag updated.");
    } catch {
      setMessage("Unable to save your bag. Check browser storage settings.");
    }
  }
  return { bag, change, message };
}

export function BagLink() {
  const { bag } = useBag();
  return (
    <Link href="/cart" className="link-nav whitespace-nowrap">
      Bag ({Object.values(bag).reduce((a, b) => a + b, 0)})
    </Link>
  );
}

export function AddToBag({
  slug,
  stock,
  price,
}: {
  slug: string;
  stock: number;
  price: string;
}) {
  const { change, message } = useBag();
  return (
    <div>
      <button
        className="btn btn-primary btn-block mt-2"
        disabled={!stock}
        onClick={() => change(slug, 1, stock)}
      >
        {stock ? "Add to bag — " + price : "Sold out"}
      </button>
      <p role="status">{message}</p>
    </div>
  );
}

type Item = Pick<FeaturedProduct, "slug" | "priceCents" | "name" | "stock">;
export function BagContents({ products }: { products: Item[] }) {
  const { bag, change, message } = useBag();
  const items = Object.entries(bag).map(([slug, qty]) => ({
    slug,
    qty,
    product: products.find((p) => p.slug === slug),
  }));
  const total = items.reduce(
    (sum, { qty, product }) =>
      sum + (product && product.stock >= qty ? product.priceCents * qty : 0),
    0,
  );
  return (
    <div className="stack mt-8">
      {items.length === 0 && <p>Your bag is empty.</p>}
      {items.map(({ slug, qty, product }) => (
        <div key={slug} className="border-b-hairline pb-5">
          {product ? (
            <Link
              className="link"
              href={"/products/" + encodeURIComponent(slug)}
            >
              {product.name}
            </Link>
          ) : (
            <p>{slug}</p>
          )}
          <p>
            {product && product.stock >= qty
              ? formatPrice(product.priceCents * qty)
              : "Unavailable at this quantity"}
          </p>
          <div className="flex flex-wrap items-center gap-4 mt-2">
            <button
              className="btn btn-sm"
              aria-label={"Decrease " + slug}
              onClick={() => change(slug, -1, 0)}
            >
              −
            </button>
            {qty}
            <button
              className="btn btn-sm"
              aria-label={"Increase " + slug}
              disabled={qty >= (product?.stock ?? 0)}
              onClick={() => change(slug, 1, product?.stock ?? 0)}
            >
              +
            </button>
            <button className="link" onClick={() => change(slug, -qty, 0)}>
              Remove
            </button>
          </div>
        </div>
      ))}
      <p role="status">{message}</p>
      {items.length > 0 && (
        <>
          <p>Available items subtotal {formatPrice(total)}</p>
          <p>Checkout is currently unavailable.</p>
        </>
      )}
      <Link href="/products" className="btn">
        Continue shopping
      </Link>
    </div>
  );
}
