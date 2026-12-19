# Performance measurements

## Method

Playwright drove the production server on loopback. The browser's PerformanceObserver, Resource Timing, Navigation Timing and Event Timing APIs supplied local measurements. The comparison uses one Chrome navigation per page at 390 × 844, in the same route order. Later navigations reuse the browser context. Images were made eager only after sampling for the visual checks. See [before.json](before.json) and [after.json](after.json).

The baseline was rerun after correcting the local Neon test transport. An earlier cold attempt had an upstream timeout. The tabulated baseline had warm image caches. Local machine load and cache timing varied. These samples cannot establish statistically significant speed changes or real-user percentiles.

| Page | LCP before (ms) | LCP after (ms) | TTFB before (ms) | TTFB after (ms) | Layout shift before / after |
| --- | ---: | ---: | ---: | ---: | ---: |
| Home | 760 | 988 | 85 | 56 | 0 / 0 |
| Products | 632 | 496 | 137 | 34 | 0 / 0 |
| Leather biker jacket | 164 | 424 | 17 | 23 | 0 / 0 |
| Collections | 488 | 480 | 30 | 18 | 0 / 0 |
| Men | 92 | 436 | 10 | 20 | 0 / 0.026 |
| New arrivals | 456 | 504 | 48 | 51 | 0 / 0 |

## Interpretation

* The product list improved by 136 ms in this sample. Home was 228 ms slower, product detail 260 ms slower, Men 344 ms slower and New Arrivals 48 ms slower. Detail routes now consult the database. The former static product list could disagree with inventory.
* An intermediate home render shifted by 0.730 while waiting for the catalog. Restoring the static hero and placing the catalog behind narrower loading boundaries brought the final observation back to zero. The observer sums visible shifts without recent input through sampling. A full page lifetime and windowed CLS are NOT VERIFIED.
* In the full run all 10 Chrome samples were below 2,500 ms LCP and below 0.1 observed shift. The menu event duration was 24 ms before and after. This is one interaction sample. Field INP and a Lighthouse score of 95 or more are NOT VERIFIED. No Lighthouse score was generated.
* Homepage script transfer grew from 143,871 to 147,317 bytes. Image transfer from resources identified as img stayed at 156,442 bytes. Initial observed resource entries increased from 24 to 29. The heap snapshot grew from 5,776,137 to 6,880,698 bytes. These are sampled transfers and heap snapshots, not total bundle size or a memory leak test. Cache hits may report zero. Negative Firefox timing values in the raw logs are excluded from comparisons.
* Original photos are served locally through responsive Next image optimization. Reduced display font variants to the weight used by the design. Shared catalog reads run concurrently, with a 20 second cache revalidation target and 60 second expiry. Auth and private data stay out of the public cache.
* In the full run the auth health request took 16 ms. PostgreSQL EXPLAIN ANALYZE reported 0.131 ms execution for ordering the eight product rows. This isolated sample excludes network and ORM cost. There is no corresponding pre-repair database latency sample.

## Open measurements

Repeat on the target host with cold and warm caches under realistic network and CPU conditions. Record production percentiles, navigation timing, CDN behavior, database capacity and sustained process memory before making speed claims.
