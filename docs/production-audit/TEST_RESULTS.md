# Test results

## Environment and isolation

Windows, Node 26.13.1, pnpm 12.21.0, npm 11.20.0, Next 16.4.6, React 19.3.0, Better Auth 1.7.27, Playwright 1.66.0, axe-core 4.14.1 and PostgreSQL 17. Chrome supplied the Chromium engine. Firefox and WebKit used Playwright's downloaded builds.

The harness initializes a temporary SCRAM-authenticated database on loopback port 55479 and a test Next server on port 3198 with generated credentials. The configured hosted connection is replaced. A preload translates Neon HTTP queries to PostgreSQL solely inside the test processes. Each run stops its own server and removes its disposable cluster. This tests SQL and app behavior locally and cannot verify Neon transport or deployed roles.

## Executed

| Check | Result |
| --- | --- |
| Original production build | PASS, 26 generated pages including static sample detail paths |
| Final production build | PASS, 15 generated pages with request-time catalog and dynamic detail routes |
| pnpm test | PASS, 5 passed, 0 failed or skipped |
| pnpm run lint and TypeScript no-emit | PASS, exit 0 |
| git diff --check | PASS, exit 0 |
| pnpm audit, pnpm audit --prod and npm audit --package-lock-only | PASS, zero known vulnerabilities in final scans |
| Drizzle metadata check | PASS |
| Migration and seed | PASS, 5 categories and 8 products in fresh PostgreSQL. Reverse SQL retained request rows in the archive. |
| API and data tests | PASS, health 200, anonymous session null, invalid signup rejected, anonymous session listing 401, foreign Origin 403, unsupported DELETE 405, sitemap and robots, missing product and collection handling, stock and price checks, uniqueness and category foreign key |
| Browser workflows | PASS in Chrome, Firefox and WebKit. Keyboard menu, search, filters, exact bag prices, persisted quantities, removal, account creation, cookie, password representation, logout and login, footer disclosure, repeat subscription |
| Responsive matrix | PASS, 300 measurements and 0 recorded issues, 31 distinct internal links checked. 44 screenshots including baseline. |
| Accessibility | PASS, 10 Chrome route samples with zero selected axe violations |
| Second pass | PASS, new category and sold-out product, $19.99 display, empty searches, 24 canonical URLs at 320px, order and item checks, duplicate request protection |
| Targeted secret patterns | 0 matching paths across 4 commits and 37 current application source files. Signature scan only. |

The baseline matrix recorded 51 observations. These comprised 18 failed HTTP requests, 18 console events, one overflow and 14 unavailable link targets. Counts overlap. A separate cold image timeout preceded that recorded baseline. Initial test transport and selector errors were fixed before recording results. The repeated measurements are in [before.json](before.json) and [after.json](after.json).

## Reproduction

From the website folder, use a supported Node installation, PostgreSQL binaries initdb and pg_ctl on PATH, free loopback ports and the project dependencies. Install the Playwright engines when absent. For the local production build the Google font optimizer needs network access or a populated cache.

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium firefox webkit
pnpm test
pnpm run typecheck
pnpm run lint
pnpm audit
npm audit --package-lock-only
pnpm exec drizzle-kit check
pnpm run test:e2e
node tests/local.mjs --recheck
```

The full matrix was run with `node tests/local.mjs` against the successful build from `node tests/local.mjs --build --flows`. The package test:e2e command combines build and matrix. The tests regenerate screenshots under docs/production-audit/screenshots and measurements in coverage/audit. The report JSON copies preserve this specific run. Keep the checked-in baseline when rerunning after repairs.

## Coverage limits

See [readiness](PRODUCTION_READINESS.md). No live traffic, production data, payment service, external delivery, full vendor endpoint enumeration, authorized staging identity setup, real device lab or sustained load test was used.
