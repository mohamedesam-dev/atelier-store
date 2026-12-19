# Production readiness

**HOLD for public release.** The local storefront passed the tested browsing and account workflows. Payments and Stripe are out of scope. This decision does not require a Stripe subscription.

| Gate | Result | Evidence and limitation |
| --- | --- | --- |
| Known critical and high package advisories | PASS locally | Both current lock scans returned zero. Broader production exposure remains NOT VERIFIED. |
| Code, type and build | PASS | Five unit cases, lint, TypeScript, production build and diff whitespace check. |
| Runtime and console | PASS in scope | No unexpected errors recorded during the full browser matrix. Unexercised routes, backend failures and real traffic remain NOT VERIFIED. |
| Navigation and critical site journeys | PASS in scope | 31 active targets, three engines, 24 sitemap pages with an extra database fixture. |
| Responsive behavior | PASS in scope | 300 layout checks across 10 widths. |
| Authentication and authorization | PARTIAL | Signup, signin, logout, protected session list and cookie checks passed. Password recovery, email ownership verification, cross-account isolation and hosted cookie configuration are NOT VERIFIED. |
| Data integrity | PARTIAL | Constraints, deduplication and rollback passed in isolated PostgreSQL. Production records, permissions, backup recovery and migration lock time are NOT VERIFIED. |
| Secret exposure | PARTIAL | Targeted scans clear. Hosted credentials, CI logs and secret rotation NOT VERIFIED. |
| Accessibility | PARTIAL | Selected axe checks passed. Full manual WCAG 2.2 AA conformance NOT VERIFIED. |
| Performance | PARTIAL | Local measurements recorded. No production percentiles, full Lighthouse grade or field INP. |
| Customer service, policy and email | BLOCKED | Business contact, full policies, recovery process and email delivery require owner configuration and approval. |
| Hosting and database release | BLOCKED | Public origin, least-privilege roles, HTTPS and shared operational controls require verification in the target environment. |
| Stripe and payment processing | SKIPPED | Excluded by user request. No collection of payment details. |

The protected environments were left untouched. Review [remaining risks](REMAINING_RISKS.md) and [migration notes](BUG_FIX_REGISTER.md) before any separate release decision.
