import { config } from "dotenv";
config({ path: ".env.local" });
config({ path: ".env" });

// Seed data mirrors the old mock catalog (src/lib/catalog.ts) so the
// storefront looks identical once it reads from the database.

const categorySeed = [
  { slug: "outerwear", label: "Outerwear", sortOrder: 1, imageUrl: "1539109136881-3be0616acf4b", imageAlt: "Woman wearing a powder-blue coat" },
  { slug: "knitwear", label: "Knitwear", sortOrder: 2, imageUrl: "1556905055-8f358a7a47b2", imageAlt: "Knit beanie and jumper flat lay" },
  { slug: "trousers", label: "Trousers", sortOrder: 3, imageUrl: "1509631179647-0177331693ae", imageAlt: "Striped wide-leg trousers" },
  { slug: "tops", label: "Tops", sortOrder: 4, imageUrl: "1523381210434-271e8be1f52b", imageAlt: "Sage green tees on hangers" },
  { slug: "men", label: "Men", sortOrder: 5, imageUrl: null, imageAlt: null },
];

const DESCRIPTION =
  "Crafted from the finest materials with meticulous attention to detail. This piece is designed to become a lasting part of your wardrobe — worn season after season, only getting better with time.";

const productSeed = [
  { slug: "leather-biker-jacket", name: "Leather Biker Jacket", category: "outerwear", priceCents: 189000, isNew: true, stock: 8, imageUrl: "1551028719-00167b16eac5", imageAlt: "Black leather biker jacket on white linen" },
  { slug: "powder-blue-coat", name: "Powder-Blue Wool Coat", category: "outerwear", priceCents: 245000, isNew: false, stock: 5, imageUrl: "1539109136881-3be0616acf4b", imageAlt: "Long powder-blue coat worn with a pale scarf" },
  { slug: "copper-bomber", name: "Copper Bomber Jacket", category: "outerwear", priceCents: 79000, isNew: true, stock: 12, imageUrl: "1591047139829-d91aecb6caea", imageAlt: "Copper-coloured bomber jacket held on a hanger" },
  { slug: "striped-wide-trouser", name: "Striped Wide-Leg Trouser", category: "trousers", priceCents: 58000, isNew: false, stock: 15, imageUrl: "1509631179647-0177331693ae", imageAlt: "Model in black and white striped wide-leg trousers" },
  { slug: "rib-knit-beanie-set", name: "Rib-Knit Beanie & Jumper Set", category: "knitwear", priceCents: 69000, isNew: false, stock: 10, imageUrl: "1556905055-8f358a7a47b2", imageAlt: "Flat lay of a rust beanie, grey knit and denim" },
  { slug: "sage-cotton-tee", name: "Sage Organic Cotton Tee", category: "tops", priceCents: 12000, isNew: false, stock: 40, imageUrl: "1523381210434-271e8be1f52b", imageAlt: "Sage green t-shirts on wooden hangers" },
  { slug: "moto-jacket-men", name: "Black Leather Moto Jacket", category: "men", priceCents: 210000, isNew: false, stock: 6, imageUrl: "1520975916090-3105956dac38", imageAlt: "Man in a black leather jacket sitting against a brick wall" },
  { slug: "linen-blouse-edit", name: "Linen Blouse Edit", category: "tops", priceCents: 32000, isNew: false, stock: 20, imageUrl: "1490481651871-ab68de25d43d", imageAlt: "Cream and printed blouses hanging on a minimal rail" },
];

async function main() {
  // Import after dotenv so DATABASE_URL is set when the client is created.
  const { db } = await import("./index");
  const { category, product } = await import("./schema");

  await db.insert(category).values(categorySeed).onConflictDoNothing();

  const cats = await db.select().from(category);
  const idBySlug = new Map(cats.map((c) => [c.slug, c.id]));

  for (const { category: catSlug, ...p } of productSeed) {
    await db
      .insert(product)
      .values({
        ...p,
        description: DESCRIPTION,
        categoryId: idBySlug.get(catSlug)!,
      })
      .onConflictDoNothing();
  }

  const count = await db.select({ slug: product.slug }).from(product);
  console.log(`Seeded. ${cats.length} categories, ${count.length} products.`);
}

main().catch(() => {
  console.error("Catalog seed failed. Check the database and migration state.");
  process.exit(1);
});
