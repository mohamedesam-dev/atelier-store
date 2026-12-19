import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { origin } from "@/lib/seo";
import { collections } from "@/lib/catalog";
import { catalog } from "@/lib/store";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const { products, categories } = await catalog();
  const paths = [
    "/",
    "/about",
    "/products",
    "/collections",
    "/new-arrivals",
    "/collections/new",
    "/collections/women",
    ...collections.map((c) => "/collections/" + c.slug),
    ...categories.map((c) => c.href),
    ...products.map((p) => "/products/" + encodeURIComponent(p.slug)),
  ];
  return [...new Set(paths)].map((path) => ({ url: origin + path }));
}
