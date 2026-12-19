import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import pg from "pg";
import { performance } from "node:perf_hooks";

export async function flows(page, base, engine) {
  const url = new URL(process.env.DATABASE_URL);
  assert.equal(url.hostname, "localhost");
  assert.equal(url.username, "atelier_test");
  const sql = new pg.Client({ connectionString: url.href });
  const email = engine + "@example.invalid";
  const password = randomBytes(18).toString("hex");
  const button = (name) => page.getByRole("button", { name, exact: true });
  const main = page.locator("main");
  page.setDefaultTimeout(12000);
  await sql.connect();
  try {
    const response = await page.goto("/");
    const headers = response.headers();
    assert.match(headers["content-security-policy"], /frame-ancestors 'none'/);
    assert.equal(headers["x-content-type-options"], "nosniff");
    assert.equal(headers["x-frame-options"], "DENY");
    assert.equal(headers["x-powered-by"], undefined);
    await page.setViewportSize({ width: 375, height: 844 });
    await page.locator("header summary").focus();
    await page.keyboard.press("Enter");
    await page.locator("details[open]").waitFor();
    await page.keyboard.press("Escape");
    await page.locator("details[open]").waitFor({ state: "hidden" });
    await page.locator("header summary").click();
    await page
      .getByRole("navigation", { name: "Mobile" })
      .getByText("Search")
      .click();
    await page.locator("#q").fill("Leather Biker");
    await button("Search").click();
    await main.locator(".product-card__name").first().waitFor();
    assert.equal(await main.locator(".product-card__name").count(), 1);
    await main.locator(".product-card__name").click();
    const json = await page
      .locator('main script[type="application/ld+json"]')
      .textContent();
    assert.equal(JSON.parse(json).name, "Leather Biker Jacket");
    await main.getByRole("button", { name: /Add to bag/i }).click();
    await page.getByText("Bag (1)", { exact: true }).click();
    await main.getByText(/subtotal/i).waitFor();
    await page.reload();
    await button("Increase leather-biker-jacket").click();
    await main.getByText("$3,780", { exact: true }).waitFor();
    await main
      .getByText("Available items subtotal $3,780", { exact: true })
      .waitFor();
    await button("Remove").click();
    await main.getByText("Your bag is empty.").waitFor();
    await page.goto("/products?category=outerwear&sort=price-asc");
    await main.getByText("Copper Bomber Jacket", { exact: true }).waitFor();
    assert.equal(
      await main.locator(".product-card__name").first().innerText(),
      "Copper Bomber Jacket",
    );
    await main.getByRole("link", { name: "All", exact: true }).click();
    await page.waitForURL("**/products?sort=price-asc");
    await main.getByText("Sage Organic Cotton Tee").waitFor();
    assert.equal(await main.locator(".product-card__name").count(), 8);
    await page.goto("/account");
    await button("Create account").click();
    await main.getByLabel("Name", { exact: true }).fill("Local Test");
    const fill = async () => {
      await main.getByLabel("Email address").fill(email);
      await main.getByLabel("Password").fill(password);
    };
    await fill();
    await button("Create account").click();
    await button("Sign out").waitFor();
    const cookies = await page.context().cookies();
    assert.ok(
      cookies.some(
        (c) =>
          c.name.includes("session_token") &&
          c.httpOnly &&
          c.sameSite !== "None",
      ),
    );
    const session = await page.request.get("/api/auth/get-session");
    assert.equal((await session.json()).user.email, email);
    const stored = await sql.query(
      'select password from account join "user" u on u.id=account.user_id where email=$1',
      [email],
    );
    assert.ok(stored.rows[0].password && stored.rows[0].password !== password);
    await button("Sign out").click();
    await button("Sign in").waitFor();
    assert.equal(
      await (await page.request.get("/api/auth/get-session")).json(),
      null,
    );
    await fill();
    await button("Sign in").click();
    await button("Sign out").click();
    await button("Sign in").waitFor();
    await page.getByText("Cookies", { exact: true }).click();
    await page.getByText(/This site uses cookies/).waitFor();
    for (let i = 0; i < 2; i++) {
      await page.locator("#footer-email").fill(email);
      const submitted = page.waitForResponse(
        (r) => r.request().method() === "POST" && r.url() === base + "/account",
      );
      await button("Subscribe").click();
      assert.equal((await submitted).status(), 200);
      await page.getByText(/subscription request has been saved/).waitFor();
      assert.ok(!page.url().includes("email="));
    }
    assert.equal(
      (
        await sql.query("select email from newsletter_request where email=$1", [
          email,
        ])
      ).rowCount,
      1,
    );
    assert.equal(
      (await sql.query("select count(*)::int as n from session")).rows[0].n,
      0,
    );
    console.log(
      engine,
      "PASS keyboard, search, sort, bag, account lifecycle, cookie, password storage, duplicate newsletter",
    );
  } finally {
    await sql.end();
  }
}

export async function backend(base) {
  const url = new URL(process.env.DATABASE_URL);
  assert.equal(url.hostname, "localhost");
  assert.equal(url.username, "atelier_test");
  const db = new pg.Client({ connectionString: url.href });
  await db.connect();
  try {
    const start = performance.now();
    const ok = await fetch(base + "/api/auth/ok");
    assert.equal(ok.status, 200);
    console.log("auth health ms", Math.round(performance.now() - start));
    const signedOut = await fetch(base + "/api/auth/get-session");
    assert.equal(await signedOut.json(), null);
    const invalid = await fetch(base + "/api/auth/sign-up/email", {
      method: "POST",
      headers: { "content-type": "application/json", origin: base },
      body: "{}",
    });
    assert.ok([400, 422].includes(invalid.status));
    const protectedRoute = await fetch(base + "/api/auth/list-sessions");
    assert.equal(protectedRoute.status, 401);
    const crossSite = await fetch(base + "/api/auth/sign-out", {
      method: "POST",
      headers: {
        origin: "https://example.invalid",
        "content-type": "application/json",
      },
      body: "{}",
    });
    assert.equal(crossSite.status, 403);
    assert.equal(
      (await fetch(base + "/api/auth/ok", { method: "DELETE" })).status,
      405,
    );
    const sitemap = await (await fetch(base + "/sitemap.xml")).text();
    assert.ok(sitemap.includes(base + "/products/copper-bomber"));
    assert.ok(
      (await (await fetch(base + "/robots.txt")).text()).includes(
        base + "/sitemap.xml",
      ),
    );
    for (const path of [
      "/products/unknown-piece",
      "/collections/unknown-collection",
    ]) {
      const response = await fetch(base + path);
      assert.ok(
        response.status === 404 || (await response.text()).includes("noindex"),
      );
    }
    for (const field of ["stock", "price_cents"]) {
      await assert.rejects(
        db.query(
          "update product set " + field + "=-1 where slug='copper-bomber'",
        ),
        { code: "23514" },
      );
    }
    await assert.rejects(
      db.query("insert into category(slug,label) values('men','Duplicate')"),
      { code: "23505" },
    );
    await assert.rejects(
      db.query(
        "insert into product(slug,name,price_cents,category_id) values('missing','No category',100,gen_random_uuid())",
      ),
      { code: "23503" },
    );
    const result = await db.query(
      "explain (analyze, format json) select * from product order by created_at, id",
    );
    console.log(
      "product query execution ms",
      result.rows[0]["QUERY PLAN"][0]["Execution Time"],
    );
    console.log(
      "PASS API health, anonymous session, validation, access, origin, method, sitemap, robots, not found, database checks",
    );
  } finally {
    await db.end();
  }
}
