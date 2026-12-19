import assert from "node:assert/strict";
import test from "node:test";
import {
  isValidOrderStatus,
  isValidSlug,
  isValidUserRole,
  isValidUuid,
  normalizeSlug,
  parseNonNegativeInt,
  parseOptionalPhotoId,
  parsePriceToCents,
} from "../src/lib/admin-validation";

test("normalizeSlug converts titles into URL-safe slugs", () => {
  assert.equal(normalizeSlug("  Cashmere Wrap Coat! "), "cashmere-wrap-coat");
  assert.equal(normalizeSlug("Men___Outerwear--Edit"), "men-outerwear-edit");
  assert.equal(isValidSlug("leather-biker-jacket"), true);
  assert.equal(isValidSlug("Bad Slug"), false);
  assert.equal(isValidSlug(""), false);
});

test("parsePriceToCents validates decimal USD inputs", () => {
  assert.equal(parsePriceToCents("240"), 24000);
  assert.equal(parsePriceToCents("1890.50"), 189050);
  assert.equal(parsePriceToCents("0"), 0);
  assert.equal(parsePriceToCents("-10"), null);
  assert.equal(parsePriceToCents("10.999"), null);
  assert.equal(parsePriceToCents("abc"), null);
});

test("parseNonNegativeInt parses integers and rejects negatives or floats", () => {
  assert.equal(parseNonNegativeInt("0"), 0);
  assert.equal(parseNonNegativeInt("42"), 42);
  assert.equal(parseNonNegativeInt("-1"), null);
  assert.equal(parseNonNegativeInt("3.5"), null);
  assert.equal(parseNonNegativeInt(""), null);
});

test("parseOptionalPhotoId accepts empty or Unsplash photo IDs", () => {
  assert.deepEqual(parseOptionalPhotoId(""), { ok: true, value: null });
  assert.deepEqual(parseOptionalPhotoId("1551028719-00167b16eac5"), {
    ok: true,
    value: "1551028719-00167b16eac5",
  });
  assert.equal(parseOptionalPhotoId("javascript:alert(1)").ok, false);
});

test("enum and uuid validators enforce allowed values", () => {
  assert.equal(isValidOrderStatus("pending"), true);
  assert.equal(isValidOrderStatus("shipped"), true);
  assert.equal(isValidOrderStatus("refunded"), false);

  assert.equal(isValidUserRole("admin"), true);
  assert.equal(isValidUserRole("customer"), true);
  assert.equal(isValidUserRole("owner"), false);

  assert.equal(isValidUuid("550e8400-e29b-41d4-a716-446655440000"), true);
  assert.equal(isValidUuid("not-a-uuid"), false);
});
