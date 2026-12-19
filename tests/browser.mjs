import { chromium, firefox, webkit } from "playwright";
import { flows, backend } from "./flows.mjs";
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const base = "http://127.0.0.1:3198";
assert.equal(process.env.ATELIER_QA, "1");
const before = process.argv.includes("--baseline");
const phase = before ? "before" : "after";
const out = "docs/production-audit/screenshots/";
mkdirSync(out, { recursive: true });
const widths = [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920, 2560];
const rows = [],
  issues = [],
  links = new Set();
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const pages = [
  "/",
  "/products",
  "/products/leather-biker-jacket",
  "/collections",
  "/collections/men",
  "/new-arrivals",
];
const sample = process.argv.includes("--sample");
const quick = process.argv.includes("--flows");
if (!before) pages.push("/account", "/cart", "/search", "/about");
const require = createRequire(import.meta.url);

for (const engine of quick
  ? [webkit, chromium, firefox]
  : [chromium, firefox, webkit]) {
  if ((before || sample) && engine !== chromium) continue;
  const installed = existsSync(engine.executablePath());
  if (!installed && engine !== chromium) {
    console.log("BLOCKED", engine.name());
    continue;
  }
  const channel = installed
    ? "chromium"
    : existsSync("C:/Program Files/Google/Chrome/Application/chrome.exe")
      ? "chrome"
      : "msedge";
  const browser = await engine.launch(engine === chromium ? { channel } : {});
  try {
    const page = await browser.newPage({
      baseURL: base,
      viewport: { width: 390, height: 844 },
    });
    const issue = (...args) =>
      issues.push([engine.name(), new URL(page.url()).pathname, ...args]);
    page.on("pageerror", (e) => issue("exception", e.name));
    page.on("console", (m) => {
      if (m.type() === "error")
        issue(
          "console",
          m.text().split(" ").slice(0, 2).join(" ").slice(0, 40),
        );
    });
    page.on("response", (r) => {
      if (r.status() >= 400)
        issue("http", new URL(r.url()).pathname, r.status());
    });
    page.on("requestfailed", (r) => {
      if (
        !/ABORT|CANCEL|cancelled|interrupted/i.test(
          r.failure()?.errorText || "",
        )
      )
        issue("failed", new URL(r.url()).pathname);
    });
    await page.addInitScript(() => {
      window.metrics = { cls: 0, lcp: 0, event: 0 };
      for (const type of [
        "largest-contentful-paint",
        "layout-shift",
        "event",
      ]) {
        if (!PerformanceObserver.supportedEntryTypes.includes(type)) continue;
        new PerformanceObserver((list) => {
          for (const e of list.getEntries()) {
            if (type === "largest-contentful-paint")
              window.metrics.lcp = Math.round(e.startTime);
            if (type === "layout-shift" && !e.hadRecentInput)
              window.metrics.cls += e.value;
            if (type === "event" && e.interactionId)
              window.metrics.event = Math.max(window.metrics.event, e.duration);
          }
        }).observe({ type, buffered: true, durationThreshold: 16 });
      }
    });
    for (const route of quick ? [] : pages) {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(route, { waitUntil: "domcontentloaded", timeout: 60000 });
      await page
        .locator("main h1")
        .first()
        .waitFor({ timeout: 10000 })
        .catch(() => issue("missing heading"));
      if (!before && !["/cart", "/account", "/search"].includes(route)) {
        await page
          .locator('link[rel="canonical"]')
          .first()
          .waitFor({ state: "attached", timeout: 5000 })
          .catch(() => issue("missing canonical"));
        if ((await page.locator('meta[property="og:title"]').count()) !== 1)
          issue("Open Graph title");
      }
      await page
        .waitForLoadState("load", { timeout: 20000 })
        .catch(() => issue("load timeout"));
      await wait(500);
      if (route === "/") {
        await page.locator("header summary").click();
        await page.locator("header summary").click();
        await wait(300);
      }
      const perf = await page.evaluate(() => {
        const entries = performance.getEntriesByType("resource");
        const bytes = (type) =>
          entries
            .filter((e) => e.initiatorType === type)
            .reduce((a, e) => a + e.transferSize, 0);
        return {
          ...window.metrics,
          ttfb: Math.round(
            performance.getEntriesByType("navigation")[0].responseStart,
          ),
          js: bytes("script"),
          images: bytes("img"),
          requests: entries.length,
          heap: performance.memory?.usedJSHeapSize,
        };
      });
      console.log(engine.name(), route, JSON.stringify(perf));
      if (engine === chromium) {
        await page.addScriptTag({
          path: require.resolve("axe-core/axe.min.js"),
        });
        const violations = await page.evaluate(async () =>
          (
            await window.axe.run({
              runOnly: {
                type: "tag",
                values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"],
              },
            })
          ).violations.map((v) => [v.id, v.nodes.length, v.nodes[0].target]),
        );
        for (const v of violations) issue("axe", ...v);
      }
      for (const href of await page
        .locator("a[href]")
        .evaluateAll((els) => els.map((a) => a.getAttribute("href"))))
        if (href.startsWith("/")) links.add(href);
      for (const width of before || sample
        ? [390, 1440]
        : [390, ...widths.filter((w) => w !== 390)]) {
        await page.setViewportSize({ width, height: width < 768 ? 844 : 960 });
        await wait(90);
        if (width === 390 || width === 1440) {
          await page.evaluate(async () => {
            for (const img of document.images) img.loading = "eager";
            await Promise.race([
              Promise.allSettled(
                [...document.images].map((img) => img.decode()),
              ),
              new Promise((r) => setTimeout(r, 12000)),
            ]);
          });
          const broken = await page
            .locator("img")
            .evaluateAll((els) =>
              els.filter((x) => !x.naturalWidth).map((x) => x.alt),
            );
          if (broken.length) issue("images", width, broken);
        }
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        );
        if (overflow > 0) issue("overflow", width, overflow);
        rows.push({
          engine: engine.name(),
          route,
          width,
          overflow,
          ...(width === 390 ? perf : {}),
        });
        if (
          (engine === chromium && [390, 1440].includes(width)) ||
          (route === "/" && [320, 768, 1280, 2560].includes(width))
        ) {
          const name = route.slice(1).replaceAll("/", "-") || "home";
          await page.screenshot({
            path:
              out +
              phase +
              "-" +
              engine.name() +
              "-" +
              name +
              "-" +
              width +
              ".jpg",
            quality: 76,
            fullPage: true,
            animations: "disabled",
          });
        }
      }
      writeFileSync(
        "coverage/audit/" + phase + ".json",
        JSON.stringify({ rows, issues }, null, 2),
      );
    }
    if (engine === chromium) {
      for (const href of links) {
        const response = await fetch(base + href);
        const body = await response.text();
        if (!response.ok || body.includes("NEXT_HTTP_ERROR_FALLBACK;404"))
          issue("link", href, response.status);
      }
      console.log("links", links.size);
    }
    if (!before && !sample) {
      if (engine === chromium) await backend(base);
      await flows(page, base, engine.name());
    }
  } finally {
    await browser.close();
  }
}
console.log(
  "measurements",
  rows.length,
  "issues",
  issues.length,
  JSON.stringify(issues.slice(0, 15)),
);
if (!quick)
  writeFileSync(
    "coverage/audit/" + phase + ".json",
    JSON.stringify({ rows, issues }, null, 2),
  );
if (!before) assert.equal(issues.length, 0);
