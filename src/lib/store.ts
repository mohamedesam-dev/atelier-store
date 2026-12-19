import "server-only";
import { connection } from "next/server";
import { cacheLife } from "next/cache";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { category, product } from "@/db/schema";
import { collections, type FeaturedProduct } from "./catalog";

// One short-lived public snapshot for this small catalog. Never cache user data.
export async function catalog() {
  await connection();
  return loadCatalog();
}

async function loadCatalog() {
  "use cache";
  cacheLife({ stale: 10, revalidate: 20, expire: 60 });
  const [cats, rows] = await Promise.all([
    db
      .select()
      .from(category)
      .orderBy(asc(category.sortOrder), asc(category.slug)),
    db.select().from(product).orderBy(asc(product.createdAt), asc(product.id)),
  ]);
  const byId = new Map(cats.map((c) => [c.id, c]));
  const products: FeaturedProduct[] = rows.map((p) => {
    const cat = p.categoryId && byId.get(p.categoryId);
    return {
      slug: p.slug,
      name: p.name,
      stock: p.stock,
      description: p.description,
      category: cat ? cat.label : "",
      categorySlug: cat ? cat.slug : "",
      priceCents: p.priceCents,
      isNew: p.isNew,
      image: p.imageUrl ? { id: p.imageUrl, alt: p.imageAlt || p.name } : null,
    };
  });
  const categories = cats.map((c) => ({
    label: c.label,
    slug: c.slug,
    href: "/collections/" + encodeURIComponent(c.slug),
    image: c.imageUrl ? { id: c.imageUrl, alt: c.imageAlt || c.label } : null,
  }));
  return { products, categories };
}

export async function getCollectionBySlug(slug: string) {
  const { categories, products } = await catalog();
  const cat = categories.find((c) => c.slug === slug);
  const editorial = collections.find((c) => c.slug === slug);
  if (editorial)
    return {
      ...editorial,
      products,
      description: editorial.eyebrow + " — " + editorial.title,
    };
  const title =
    cat?.label ??
    (slug === "new" ? "New Arrivals" : slug === "women" ? "Women" : null);
  if (!title) return;
  const pieces = products.filter((p) =>
    cat
      ? p.categorySlug === slug
      : slug === "new"
        ? p.isNew
        : p.categorySlug !== "men",
  );
  return {
    title,
    products: pieces,
    image: cat?.image ?? pieces.find((p) => p.image)?.image,
    description: "Shop the " + title + " collection at Atelier.",
  };
}
