// Sample catalog for the storefront. Replace with Drizzle queries on the
// `product` table once products exist. Prices are integer cents, like the DB.
// Images are Unsplash photos, addressed by photo id (see src/components/photo.tsx).

export type Img = { id: string; alt: string };

export type FeaturedProduct = {
  slug: string;
  name: string;
  category: string;
  priceCents: number;
  image: Img;
  isNew?: boolean;
};

export type Collection = {
  slug: string;
  title: string;
  eyebrow: string;
  cta: string;
  image: Img;
};

export const navLinks = [
  { label: "New", href: "/collections/new" },
  { label: "Women", href: "/collections/women" },
  { label: "Men", href: "/collections/men" },
  { label: "Outerwear", href: "/collections/outerwear" },
  { label: "Knitwear", href: "/collections/knitwear" },
  { label: "Trousers", href: "/collections/trousers" },
] as const;

export const heroImage: Img = {
  id: "1445205170230-053b83016050",
  alt: "Rail of neutral-toned garments hanging in a shop window",
};

export const storyImage: Img = {
  id: "1441986300917-64674bd600d8",
  alt: "Interior of a boutique with garments on rails and shelves",
};

export const collections: Collection[] = [
  {
    slug: "autumn-edit",
    eyebrow: "Autumn / Winter",
    title: "The Autumn Edit",
    cta: "Discover",
    image: {
      id: "1539109136881-3be0616acf4b",
      alt: "Woman in a powder-blue coat standing in a cathedral square",
    },
  },
  {
    slug: "leather-atelier",
    eyebrow: "Craft",
    title: "Leather Atelier",
    cta: "Explore",
    image: {
      id: "1551028719-00167b16eac5",
      alt: "Black leather biker jacket laid flat on white linen",
    },
  },
];

export const featuredProducts: FeaturedProduct[] = [
  {
    slug: "leather-biker-jacket",
    name: "Leather Biker Jacket",
    category: "Outerwear",
    priceCents: 189000,
    isNew: true,
    image: {
      id: "1551028719-00167b16eac5",
      alt: "Black leather biker jacket on white linen",
    },
  },
  {
    slug: "powder-blue-coat",
    name: "Powder-Blue Wool Coat",
    category: "Outerwear",
    priceCents: 245000,
    image: {
      id: "1539109136881-3be0616acf4b",
      alt: "Long powder-blue coat worn with a pale scarf",
    },
  },
  {
    slug: "copper-bomber",
    name: "Copper Bomber Jacket",
    category: "Outerwear",
    priceCents: 79000,
    isNew: true,
    image: {
      id: "1591047139829-d91aecb6caea",
      alt: "Copper-coloured bomber jacket held on a hanger",
    },
  },
  {
    slug: "striped-wide-trouser",
    name: "Striped Wide-Leg Trouser",
    category: "Trousers",
    priceCents: 58000,
    image: {
      id: "1509631179647-0177331693ae",
      alt: "Model in black and white striped wide-leg trousers",
    },
  },
  {
    slug: "rib-knit-beanie-set",
    name: "Rib-Knit Beanie & Jumper Set",
    category: "Knitwear",
    priceCents: 69000,
    image: {
      id: "1556905055-8f358a7a47b2",
      alt: "Flat lay of a rust beanie, grey knit and denim",
    },
  },
  {
    slug: "sage-cotton-tee",
    name: "Sage Organic Cotton Tee",
    category: "Tops",
    priceCents: 12000,
    image: {
      id: "1523381210434-271e8be1f52b",
      alt: "Sage green t-shirts on wooden hangers",
    },
  },
  {
    slug: "moto-jacket-men",
    name: "Black Leather Moto Jacket",
    category: "Men",
    priceCents: 210000,
    image: {
      id: "1520975916090-3105956dac38",
      alt: "Man in a black leather jacket sitting against a brick wall",
    },
  },
  {
    slug: "linen-blouse-edit",
    name: "Linen Blouse Edit",
    category: "Tops",
    priceCents: 32000,
    image: {
      id: "1490481651871-ab68de25d43d",
      alt: "Cream and printed blouses hanging on a minimal rail",
    },
  },
];

export const categories = [
  {
    label: "Outerwear",
    href: "/collections/outerwear",
    image: {
      id: "1539109136881-3be0616acf4b",
      alt: "Woman wearing a powder-blue coat",
    },
  },
  {
    label: "Knitwear",
    href: "/collections/knitwear",
    image: {
      id: "1556905055-8f358a7a47b2",
      alt: "Knit beanie and jumper flat lay",
    },
  },
  {
    label: "Trousers",
    href: "/collections/trousers",
    image: {
      id: "1509631179647-0177331693ae",
      alt: "Striped wide-leg trousers",
    },
  },
  {
    label: "Tops",
    href: "/collections/tops",
    image: {
      id: "1523381210434-271e8be1f52b",
      alt: "Sage green tees on hangers",
    },
  },
] as const;

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function formatPrice(cents: number) {
  return usd.format(cents / 100);
}

/* ---------- Collection resolver ----------------------------------------- */

export type ResolvedCollection = {
  slug: string;
  title: string;
  description: string;
  image: Img | null;
  products: FeaturedProduct[];
};

/**
 * Map every known collection slug to a title, hero image, and filtered
 * product list. Returns `undefined` for unknown slugs (→ 404).
 *
 * Slug sources:
 *  - navLinks:   new, women, men, outerwear, knitwear, trousers
 *  - collections: autumn-edit, leather-atelier  (editorial)
 *  - categories:  outerwear, knitwear, trousers, tops
 */
export function getCollectionBySlug(
  slug: string,
): ResolvedCollection | undefined {
  // --- Category-based collections (outerwear, knitwear, trousers, tops, men) ---
  const categoryMatch = categories.find(
    (c) => c.href === `/collections/${slug}`,
  );
  if (categoryMatch) {
    return {
      slug,
      title: categoryMatch.label,
      description: `Shop the full ${categoryMatch.label.toLowerCase()} collection at Atelier.`,
      image: categoryMatch.image,
      products: featuredProducts.filter(
        (p) => p.category.toLowerCase() === categoryMatch.label.toLowerCase(),
      ),
    };
  }

  // Men (nav link but not in `categories` array)
  if (slug === "men") {
    return {
      slug,
      title: "Men",
      description: "Shop menswear at Atelier.",
      image: {
        id: "1520975916090-3105956dac38",
        alt: "Man in a black leather jacket",
      },
      products: featuredProducts.filter(
        (p) => p.category.toLowerCase() === "men",
      ),
    };
  }

  // --- Special slugs ---
  if (slug === "new") {
    const newProducts = featuredProducts.filter((p) => p.isNew);
    return {
      slug,
      title: "New Arrivals",
      description: "Discover the latest pieces added to Atelier.",
      image: newProducts[0]?.image ?? null,
      products: newProducts,
    };
  }

  if (slug === "women") {
    // Everything except the "Men" category
    const womenProducts = featuredProducts.filter(
      (p) => p.category.toLowerCase() !== "men",
    );
    return {
      slug,
      title: "Women",
      description: "Shop womenswear at Atelier.",
      image: womenProducts[0]?.image ?? null,
      products: womenProducts,
    };
  }

  // --- Editorial collections ---
  const editorial = collections.find((c) => c.slug === slug);
  if (editorial) {
    // Editorial collections show all products (curated selection)
    return {
      slug,
      title: editorial.title,
      description: `${editorial.eyebrow} — ${editorial.title}. Explore the collection at Atelier.`,
      image: editorial.image,
      products: featuredProducts,
    };
  }

  return undefined;
}

/** All known collection slugs for static generation. */
export function getAllCollectionSlugs(): string[] {
  const fromNav = navLinks.map((l) => l.href.replace("/collections/", ""));
  const fromEditorial = collections.map((c) => c.slug);
  const fromCategories = categories.map((c) =>
    c.href.replace("/collections/", ""),
  );

  return [...new Set([...fromNav, ...fromEditorial, ...fromCategories])];
}
