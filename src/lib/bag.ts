export type Bag = Record<string, number>;

export function parseBag(raw: string | null): Bag {
  if (!raw || raw.length > 50000) return {};
  try {
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object" || Array.isArray(data)) return {};
    const bag: Bag = {};
    for (const [slug, qty] of Object.entries(data)) {
      if (
        /^[a-z0-9-]{1,150}$/.test(slug) &&
        typeof qty === "number" &&
        Number.isSafeInteger(qty) &&
        qty > 0 &&
        qty <= 999
      )
        bag[slug] = qty;
    }
    return bag;
  } catch {
    return {};
  }
}
