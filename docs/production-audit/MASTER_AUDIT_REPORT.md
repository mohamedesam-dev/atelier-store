# Atelier production audit

**13 December 2026 · Release on hold**

The catalog and account journeys passed the local production build and browser checks. Public launch still needs approved customer support, privacy and email processes, and verified hosting and database controls. Stripe and payment setup were skipped by request. The site supports browsing and a browser-local bag. It cannot accept orders.

## Starting point

The site is a nested Git repository on `review/atelier-quality`. The local checkpoint `checkpoint/production-audit-203ef8f` points to `203ef8f323b77df5b3c35ad2209f1cdf6162ba4e`. Its worktree was clean. Parent workspace changes were left alone. No push, publication, shared migration or production transaction was performed.

The original build succeeded. A Chrome crawl found 14 missing destinations among 38 link targets, including account, search, cart and all 11 footer links. The bag button did nothing, the newsletter placed addresses in URLs, and detail pages used a mock catalog. One of 12 baseline layouts overflowed. The dependency scan found five advisories, including one critical and two high. No project test suite existed.

## Final assessment

A single public catalog now supplies prices, stock, categories, details, search, cards and the bag. The account UI uses the existing auth provider. The newsletter saves deduplicated requests without sending mail. Nine previously dead footer entries now expand inline using known service details and disclosure of missing information. Review those statements before publication.

The first rerun caught TypeScript errors, a cache warm-up problem, layout shifts and an account mode defect. WebKit caught premature mobile menu dismissal. Corrections passed the subsequent cross-browser run. A separate second pass used a fresh database with an additional unseeded category and product. It checked sold-out state, price precision, negative cases, order constraints, sitemap entries and rollback.

## Evidence-based scores

These are observed pass ratios for the named checks. The denominators describe coverage. They are not a security certification, Lighthouse grades, or a composite production score.

| Area | Baseline | Final local score | What was counted |
| --- | --- | --- | --- |
| Security | 5 advisory findings | 2/2 clean lock scans | npm and pnpm dependency graphs |
| Functionality | 24/38 reachable targets | 31/31 reachable targets | Distinct links found in tested pages. Nine footer destinations became disclosures. |
| Performance | 6/6 | 10/10 | Chrome samples with LCP below 2,500 ms and observed layout shift below 0.1 |
| Accessibility | 6/6 | 10/10 | Sampled Chrome routes with zero selected axe violations |
| Responsiveness | 11/12 | 300/300 | Route and viewport combinations without document overflow |
| Code quality | No unit suite | 5/5 | Unit tests. TypeScript, lint and production build also passed. |
| Reliability | No automated journey suite | 3/3 | Engines completing search, cart persistence, account lifecycle and duplicate subscription journeys |

## Deliverables

* [Bug and fix register](BUG_FIX_REGISTER.md) includes severity, causes and migration recovery.
* [Security report](SECURITY_REPORT.md) covers controls, testing boundaries and identity.
* [Test results](TEST_RESULTS.md) lists commands, environment and reproduction notes.
* [Performance report](PERFORMANCE_REPORT.md) includes measured improvements and regressions.
* [Accessibility report](ACCESSIBILITY_REPORT.md) includes visual review and automated coverage.
* [Readiness gate](PRODUCTION_READINESS.md) distinguishes local results from release requirements.
* [Remaining risks](REMAINING_RISKS.md) records ownership decisions and missing dependencies.
* [Screenshots](screenshots/) and [baseline](before.json) and [final](after.json) measurements preserve local evidence.

## Changed files

Paths are relative to the website repository.

| Group | Files |
| --- | --- |
| Configuration | README.md, package.json, package-lock.json, pnpm-workspace.yaml, pnpm-lock.yaml, eslint.config.mjs, next.config.ts |
| Database | src/db/index.ts, schema.ts and seed.ts, drizzle/0001_integrity.sql, drizzle/meta/0001_snapshot.json, drizzle/meta/_journal.json, drizzle/rollback/0001_integrity.sql |
| App shell | src/app/layout.tsx, globals.css, page.tsx, error.tsx, loading.tsx, robots.ts, sitemap.ts, subscribe.ts |
| Routes under src/app | about/page.tsx, account/account.tsx, account/page.tsx, cart/page.tsx, search/page.tsx, api/auth/[...all]/route.ts, collections/page.tsx, collections/[slug]/page.tsx, products/page.tsx, products/[slug]/page.tsx, new-arrivals/page.tsx |
| Components under src/components | bag.tsx, newsletter.tsx, photo.tsx, product-card.tsx, site-footer.tsx, site-header.tsx |
| Libraries under src/lib | auth.ts, bag.ts, catalog.ts, email.ts, seo.ts, store.ts |
| Media and QA | Ten original JPEGs under public/photos, tests/browser.mjs, tests/catalog.test.ts, tests/flows.mjs, tests/local-db.cjs, tests/local.mjs, tests/recheck.mjs and this audit directory |
