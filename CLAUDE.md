# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md


## Commands

```bash
npm run dev      # next dev
npm run build    # next build
npm run start    # next start
npm run lint     # eslint (flat config in eslint.config.mjs)
```

There is no test runner configured.

## Stack

Next.js 16 (App Router, `src/app`), React 19, Tailwind CSS 4 (via `@tailwindcss/turbopack`), Neon serverless Postgres + Drizzle ORM, Better Auth. Path alias `@/*` → `src/*`.

`next.config.ts` enables `cacheComponents` and `partialPrefetching` and wires a Turbopack loader rule for `*.css`. AGENTS.md warns this Next.js version differs from training data — consult `node_modules/next/dist/docs/` before writing Next-specific code.

## Architecture

- **Database** (`src/db/`): `index.ts` builds a single `db` using the `neon-http` driver (stateless HTTP, no connection pool or interactive transactions) from `DATABASE_URL`. `schema.ts` holds both the Better Auth tables (`user`, `session`, `account`, `verification`) and the store tables (`product`, `order`, `orderItem`). Money is stored as integer cents (`priceCents`, `totalCents`, `unitPriceCents`); `orderItem.unitPriceCents` snapshots the price at purchase time. Order status is a text enum: `pending | paid | shipped | cancelled`.


- **Auth** (`src/lib/auth.ts`): Better Auth with the Drizzle adapter (`provider: "pg"`, passing the full schema), email/password enabled, and the `nextCookies()` plugin. The Better Auth tables in `schema.ts` must stay compatible with what Better Auth expects — if you change auth config/plugins, update those tables to match.



- **Auth routes/client**: `src/app/api/auth/[...all]/route.ts` mounts the handler via `toNextJsHandler(auth)`. Client components use `src/lib/auth-client.ts` (`signIn`, `signUp`, `signOut`, `useSession`); server code uses `auth` from `@/lib/auth`.
- `src/app/page.tsx` is still the create-next-app placeholder; no store UI exists yet.

## Environment

Copy `.env.example` to `.env.local` and set `DATABASE_URL` (Neon), `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`.

`drizzle.config.ts` reads `.env.local` and outputs migrations to `./drizzle`, but **`drizzle-kit` is not in `package.json`** — install it (`npm i -D drizzle-kit`) before running `npx drizzle-kit generate|migrate|push`.
