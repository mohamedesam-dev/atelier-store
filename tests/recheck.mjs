// Independent second pass against a fresh cluster and an existing production build.
import assert from "node:assert/strict";
import pg from "pg";
import { chromium } from "playwright";
import { existsSync } from "node:fs";

assert.equal(process.env.ATELIER_QA, "1");
const connectionString = process.env.DATABASE_URL;
const url = new URL(connectionString);
assert.equal(url.hostname, "localhost");
assert.equal(url.username, "atelier_test");
assert.equal(url.port, "55479");
const db = new pg.Pool({ connectionString, max: 4 });
const base = "http://127.0.0.1:3198";
const channel = existsSync(chromium.executablePath())
  ? "chromium"
  : existsSync("C:/Program Files/Google/Chrome/Application/chrome.exe")
    ? "chrome"
    : "msedge";
const browser = await chromium.launch({ channel });
try {
  // A new, unseeded category with a sold-out product and a fractional price.
  await db.query("insert into category (slug,label) values ($1,$2)", [
    "scarves",
    "Scarves",
  ]);
  await db.query(
    "insert into product (slug,name,category_id,price_cents,stock) select $1,$2,id,1999,0 from category where slug='scarves'",
    ["cotton-scarf", "Cotton Scarf"],
  );
  const page = await browser.newPage({
    baseURL: base,
    viewport: { width: 320, height: 820 },
  });
  const errors = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.type());
  });
  page.on("pageerror", (e) => errors.push(e.name));
  await page.goto("/collections");
  await page.locator('main a[href="/collections/scarves"]').click();
  await page.getByText("Cotton Scarf", { exact: true }).click();
  await page.getByRole("heading", { name: "Cotton Scarf" }).waitFor();
  await page.getByRole("main").getByText("$19.99", { exact: true }).waitFor();
  assert.ok(await page.getByRole("button", { name: "Sold out" }).isDisabled());
  await page.goto("/products?category=missing");
  await page.getByText("No pieces found").waitFor();
  await page.goto("/search");
  await page.locator("#q").fill("No match");
  await page.locator("main button").click();
  await page.getByText("No pieces found").waitFor();
  const xml = await (await fetch(base + "/sitemap.xml")).text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.ok(urls.includes(base + "/products/cotton-scarf"));
  for (const href of urls) {
    assert.equal(new URL(href).origin, base);
    await page.goto(href);
    await page.locator("main h1").waitFor();
    const canonical = await page
      .locator('link[rel="canonical"]')
      .getAttribute("href");
    assert.equal(new URL(canonical).href, new URL(href).href);
    assert.ok(
      !/not found|couldn.t load/i.test(
        await page.locator("main h1").innerText(),
      ),
    );
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
  assert.deepEqual(errors, []);
  console.log(
    "PASS live catalog, sold-out state, exact price, empty results and",
    urls.length,
    "canonical pages at 320px",
  );
  await Promise.all(
    [1, 2, 3, 4].map(() =>
      db.query(
        "insert into newsletter_request (email) values ('repeat@example.invalid') on conflict do nothing",
      ),
    ),
  );
  assert.equal(
    (await db.query("select email from newsletter_request")).rowCount,
    1,
  );
  await db.query('insert into "user"(id,name,email) values ($1,$2,$3)', [
    "test",
    "QA",
    "local@example.invalid",
  ]);
  await assert.rejects(
    db.query('insert into "order" (user_id,total_cents) values ($1,-1)', [
      "test",
    ]),
    { code: "23514" },
  );
  await assert.rejects(
    db.query(
      'insert into "order" (user_id,total_cents,status) values ($1,0,$2)',
      ["test", "wrong"],
    ),
    { code: "23514" },
  );
  const order = await db.query(
    'insert into "order" (user_id,total_cents) values ($1,1999) returning id',
    ["test"],
  );
  for (const [qty, price] of [
    [0, 1999],
    [1, -1],
  ]) {
    await assert.rejects(
      db.query(
        "insert into order_item (order_id,product_id,quantity,unit_price_cents) select $1,id,$2,$3 from product where slug='cotton-scarf'",
        [order.rows[0].id, qty, price],
      ),
      { code: "23514" },
    );
  }
  console.log(
    "PASS order status, total, item price, quantity and duplicate request constraints",
  );
} finally {
  await browser.close();
  await db.end();
}
