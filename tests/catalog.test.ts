import { test } from "node:test";
import assert from "node:assert/strict";
import { filterProducts, formatPrice, photoUrl } from "../src/lib/catalog";
import { normalizeEmail } from "../src/lib/email";
import { parseBag } from "../src/lib/bag";

const item = {
  slug: "hat",
  category: "Hats",
  categorySlug: "hats",
  priceCents: 1999,
  name: "Blue hat",
  isNew: false,
  stock: 2,
  description: "",
  image: null,
};
const items = [
  item,
  { ...item, name: "Grey hat", slug: "grey", priceCents: 1000, isNew: true },
];
test("display cents without rounding", () => {
  assert.equal(formatPrice(1999), "$19.99");
  assert.equal(formatPrice(2000), "$20");
});
test("match product and category without mutating source", () => {
  assert.deepEqual(filterProducts(items, "hats", "featured", "BLUE"), [item]);
  assert.equal(filterProducts(items, "all", "price-asc")[0].slug, "grey");
  assert.equal(filterProducts(items, "all", "price-desc")[0], item);
  assert.equal(filterProducts(items, "all", "new")[0].slug, "grey");
  assert.deepEqual(filterProducts(items, "unknown", "new"), []);
  assert.equal(items[0], item);
});
test("only accept photo IDs", () => {
  assert.equal(
    photoUrl("1445205170230-053b83016050"),
    "/photos/1445205170230-053b83016050.jpg",
  );
  assert.equal(photoUrl("https://example.org/a"), null);
  assert.equal(photoUrl("../other"), null);
});
test("ignore invalid bag quantities and damaged storage", () => {
  assert.deepEqual(parseBag("invalid"), {});
  assert.deepEqual(
    parseBag('{"hat":2,"bad":-1,"extra":1.5,"big":1000,"s":"3"}'),
    { hat: 2 },
  );
});
test("normalize newsletter addresses and reject malformed submissions", () => {
  assert.equal(normalizeEmail("  Local@Example.org "), "local@example.org");
  for (const value of [
    null,
    {},
    "",
    "aa@bb",
    "a@c..com",
    "a b@x.org",
    "a".repeat(255) + "@x.org",
  ])
    assert.equal(normalizeEmail(value), null);
});
