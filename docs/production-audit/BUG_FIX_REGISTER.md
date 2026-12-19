# Findings and repairs

Severity reflects impact on this storefront. Package advisories use the scanner's assigned severity. The baseline is the local checkpoint at 203ef8f.

| ID | Severity | Evidence and root cause | Repair and verification |
| --- | --- | --- | --- |
| 01 | Critical | pnpm flagged cross-spawn on Windows. | Pin patched transitive version in both dependency graphs. Both rescans clear. |
| 02–03 | High | Two additional Windows advisories affected the same package. | Same update as 01. No separate exploit tests performed. |
| 04 | High | Cart, account and search returned 404. Bag count was a constant and Add to bag had no event handler. | Added sign-up, login and logout, search, local bag persistence, quantity and subtotal controls. Browser tests cover the three journeys. |
| 05 | High | Hardcoded product detail and editorial pages could disagree with database lists. The original data source omitted stock. | Shared short-lived database catalog, one card component, stock-aware actions, dynamic detail lookups, paired image and alt selection. Seeded routes checked in browsers. |
| 06 | Scope | No checkout, order creation, payments or fulfillment. | Payment setup skipped by request. Bag explicitly states checkout is unavailable. No simulated success or live transaction. |
| 07 | Medium | Default GET newsletter exposed submitted email in the URL. No persistence or validation. | Server action with input validation, request limit and unique inserts. Repeat submissions checked. Delivery and consent workflow remain open. |
| 08 | Medium | Footer contained 11 missing routes including About. | Restored About and Craftsmanship with existing copy. Nine topics now use accessible inline disclosures. Missing business information and policy approval remain open. |
| 09 | Medium | Collection banner's aspect ratio and minimum height forced a 576px width at 390px. | Explicit full width and clamped height. Compare the before and after collection screenshots. |
| 10 | Medium | Remote image optimizer returned 504 during a cold baseline request. | Saved the same ten JPEGs locally. Kept responsive optimization, narrowed remote fallback and switched hero priority to preload. |
| 11 | Medium | Old esbuild development server dependency. | Updated the legacy nested dependency and verified Drizzle and package scans. |
| 12 | Medium | Price formatting rounded fractional dollars. Raw sort parameters and category reset lost state. | Preserve cents, validate sort keys, encode filters and retain search and sort. Unit and browser assertions cover ordering and prices. |
| 13 | Medium | Schema permitted invalid stock, amount, quantity and status values. Several foreign keys lacked indexes. | Generated migration 0001 with six checks and six lookup indexes, removed redundant slug index. See test results and manual rollback instructions. |
| 14 | Medium | Missing response policies, unrestricted sign-out response for a signed-out foreign origin, raw error logging, unbounded query duration. | Header policies, explicit POST origin check, generic failure handling and per-request timeout. API checks cover origin, headers and validation. Timeout under a real outage is unverified. |
| 15 | Medium | Mobile menu remained open during navigation. Small screens lacked search and account links. WebKit also blurred the menu before navigating in an intermediate build. | Keyboard dismissal, explicit link close, outside pointer handling, null blur guard, scrollable menu and accessible links. |
| 16 | Medium | No automated tests. npm lock omitted development tools. | Added unit, browser, API and DB harnesses. Synchronized both lockfiles. |
| 17 | Medium | First repair introduced cache warm-up diagnostics and layout shifts. Account returned to registration after sign-out. | Defer catalog reads to request time, stream below the static hero, reserve loading space and reset account mode. Rebuilt and retested. |
| 18 | Low | minimatch advisory. | Updated affected dependency. Both lock scans clear. |
| 19 | Low | Missing metadata, canonical URLs, sitemap, robots and structured product data. | Shared metadata helper, dynamic sitemap, robots file and escaped product JSON-LD. Private and utility routes request no indexing. |
| 20 | Low | Duplicate card markup, unused font weights, broad image parameters, fallback images paired with unrelated alt text. | Shared card and image functions, matched fallback records and reduced font variants. |
| 21 | Low | Generated template assets, outdated setup descriptions and no documented test or migration recovery procedure. | Retained unused public templates to avoid invalidating external URLs. See test and recovery notes. |

## Migration procedure

Review existing records for invalid stock, prices, quantities, totals and statuses before applying 0001. The migration contains no row repair. A constraint conflict should abort the change. Plan a maintenance window for table locks. Take a verified backup first. Deployment and migration to shared data were outside this run.

The manual reverse script in `drizzle/rollback/0001_integrity.sql` restores the previous checks and indexes and renames the requests table to retain its records. Review the archive name for conflicts first. A manual SQL rollback does not rewind Drizzle migration bookkeeping. Coordinate a forward recovery migration or restore a matching backup and application version before reapplying.
