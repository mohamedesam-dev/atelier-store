export type Img = { id: string; alt: string };

export type FeaturedProduct = {
  slug: string;
  name: string;
  category: string;
  priceCents: number;
  image: Img | null;
  isNew: boolean;
  categorySlug: string;
  stock: number;
  description: string;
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

const localPhotos = new Set([
  "1445205170230-053b83016050",
  "1441986300917-64674bd600d8",
  "1539109136881-3be0616acf4b",
  "1551028719-00167b16eac5",
  "1591047139829-d91aecb6caea",
  "1509631179647-0177331693ae",
  "1556905055-8f358a7a47b2",
  "1523381210434-271e8be1f52b",
  "1520975916090-3105956dac38",
  "1490481651871-ab68de25d43d",
]);

export function photoUrl(id: string) {
  if (localPhotos.has(id)) return "/photos/" + id + ".jpg";
  if (!/^[0-9]{10,13}-[a-f0-9]{12}$/.test(id)) return null;
  return (
    "https://images.unsplash.com/photo-" +
    id +
    "?auto=format&fit=crop&w=1400&q=75"
  );
}

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});
export function formatPrice(cents: number) {
  return usd.format(cents / 100).replace(/\.00$/, "");
}

export function filterProducts(
  products: FeaturedProduct[],
  category: string,
  sort: string,
  query = "",
) {
  const term = query.trim().toLowerCase();
  const matches = products.filter(
    (p) =>
      (category === "all" || p.categorySlug === category) &&
      (p.name + " " + p.category).toLowerCase().includes(term),
  );
  if (sort === "price-asc") matches.sort((a, b) => a.priceCents - b.priceCents);
  if (sort === "price-desc")
    matches.sort((a, b) => b.priceCents - a.priceCents);
  if (sort === "new") matches.sort((a, b) => Number(b.isNew) - Number(a.isNew));
  return matches;
}
