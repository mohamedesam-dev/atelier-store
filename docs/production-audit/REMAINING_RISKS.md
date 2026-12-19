# Remaining risks and release decisions

| Priority | State | Outstanding work |
| --- | --- | --- |
| Scope | SKIPPED | Stripe and payment setup were excluded by request. No payment subscription is needed for the local catalog or bag. The storefront cannot take orders. The browser bag reserves no inventory. |
| High | BLOCKED | No verified business contact, full privacy or sale terms, approved return instructions or mailing consent lifecycle. Footer disclosures describe the limited current service. Review all statements before accepting public signups. No newsletter delivery, verification email or password recovery provider is connected. |
| High | NOT VERIFIED | Production identity, role grants, exposure of public database schemas, TLS and hosting configuration. Review least privilege, direct database access, backups, migration safety, HTTPS, session cookie flags, trusted proxy IP configuration and secret handling in the target environment. |
| Medium | NOT VERIFIED | No shared rate limit store or upstream abuse tests. Local newsletter budget is shared by all visitors within each worker. A burst can affect other users. Review global and per-user quotas before opening the site. |
| Medium | NOT VERIFIED | Short cached reads may show stale stock. The whole small public catalog is fetched on a cache miss. Introduce bounded database filtering and pagination if the catalog grows. Validate with production-scale data and concurrent requests. Orders and user deletion retention require a business rule. |
| Medium | NOT VERIFIED | Production performance, field INP, CDN behavior, error reporting, sustained memory use, traffic capacity, downstream outages and cache invalidation across regions. |
| Medium | NOT VERIFIED | Full manual WCAG review with assistive technology, high zoom, forced colors, text spacing and real touch hardware. Dynamic photos can change text contrast. |
| Low | Review | Both npm and pnpm locks exist. Recheck both after updates. The release verification used pnpm-installed packages. Upstream tooling reports deprecated ESLint 9 and two legacy esbuild-kit packages. Plan compatible upgrades. |
| Low | Review | Confirm use rights for the existing imagery, final editorial descriptions and branding, favicon and deployment origin. The ten cached files preserve existing Unsplash IDs. The starter SVGs remain unused. |

## Operational boundary

Nothing was deployed, pushed or published. No external account was created. Synthetic accounts and mailing requests lived in disposable databases. The local checkpoint is the starting source, not a production database backup. Do not assume the isolated test results certify hosted data or policies.
