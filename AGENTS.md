<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Project context: SpearLog

Spearfishing logbook web app. The folder is `FishLog`, the package is `spearlog`, the product name is **SpearLog**. `README.md` covers setup, env vars, deployment and the migration workflow; this section covers what it doesn't.

## Stack

- Next.js 16.2 (App Router, Turbopack), React 19, TypeScript, Tailwind v4.
- Drizzle ORM over libSQL: `./local.db` locally, hosted Turso in production. Same client code (`db/client.ts`); it switches on `TURSO_DATABASE_URL`.
- Auth.js v5 beta (`next-auth`), credentials provider, JWT sessions, bcrypt hashes. Config in `auth.ts`.
- react-hook-form + zod (`lib/validation/`), recharts, leaflet / react-leaflet.
- Hosted on Vercel (project `spear-log`), repo `allcamteq/SpearLog` on GitHub, branch `main`.

## Commands

- `npm run dev`, `npm run build`, `npm run lint`. There is no test suite.
- `npm run db:generate` then `npm run db:migrate` for schema changes. Do not use `db:push` now that `drizzle/` holds a committed baseline.
- Production migrations are a manual step: run `db:migrate` with the production Turso vars set. Preview deployments share the production database, so the build never migrates.

## Layout

- `app/`: pages and `app/api/*` route handlers. Nav order: New session, Logbook (`/`), Insights (`/insights2`), Trip planning, Marks, Maintenance. Account is behind the logo link.
- `components/`: UI. `components/insights2/` is the current Insights page.
- `db/schema.ts`: single source of truth for tables and enum vocabularies (`TIDE_TYPES`, `CURRENT_LEVELS`, ...). `db/queries/` holds all data access, always scoped by `userId`.
- `lib/`: domain logic. Shared Tailwind class helpers (`button()`, `inputClass`, `cardClass`) live in `lib/ui.ts`; use them instead of ad-hoc classes.
- `proxy.ts`: Next 16's renamed middleware. It re-exports `auth` and lists the public paths in its matcher.

## Things that are easy to get wrong

- **Next 16 differs from older versions** (see the top of this file). Middleware is `proxy.ts`, not `middleware.ts`.
- **Adding a public page or API route** means adding it to the matcher in `proxy.ts`, or it redirects to `/login`.
- **Route handlers must call `getUserId()`** (`lib/auth-helpers.ts`) and return 401 themselves; the proxy doesn't cover every path. Every query must filter by that user id.
- **`/analysis` is the legacy insights page.** It is not linked from the nav; `/insights2` replaced it. Some components exist twice (`components/x.tsx` and `components/insights2/x.tsx`); edit the `insights2` copy unless working on the legacy page.
- **`next.config.ts`** pins `turbopack.root` (a stray lockfile in a parent folder breaks route resolution) and keeps `geo-tz` in `serverExternalPackages` (bundling breaks its data-file lookup). Leave both.
- **Geocoding** (`lib/geocode.ts`): Nominatim locally, LocationIQ in production, because Nominatim blocks datacenter IPs and fails silently on Vercel.
- **Third-party quotas** (`lib/rate-limit.ts`): `checkProviderQuota()` caps LocationIQ and Stormglass per user and app-wide per day. Stormglass's free tier is about 50 requests/day, so call the quota check once per user action and pass `cost` when an action makes several upstream calls (trip planning costs 2). Signup and login are throttled with `checkAndHit()`.
- **Private GPS** (`lib/private-gps-crypto.ts`, `app/api/account/private-gps/route.ts`): opt-in, client-side AES-GCM. The key is generated and kept in the browser and never sent to the server. When enabled, `marks.lat`/`lng` are null and `marks.gps_encrypted` holds the ciphertext, so server code cannot read mark coordinates for those users. Enabling or disabling re-encrypts every mark in one transaction, all or nothing.
- **Trip planning** (`lib/trip-score.ts`, `lib/trip-conditions.ts`, `lib/log-evidence.ts`): scores a day out of 10 from a Stormglass forecast using an English Channel spearfishing conditions guide, then nudges the score using the user's own logged sessions at that location. `trip-score.ts` and `log-evidence.ts` are pure (no I/O, no clock), and `trip-score.ts` is reachable from the client bundle, so it may only `import type` from modules that pull in the Drizzle schema.
- **Password reset** (`lib/password-reset.ts`, `lib/mail.ts`): only the token's SHA-256 is stored. Without `RESEND_API_KEY` the link is written to the server log instead of emailed.
- **Session photo uploads were removed** (migration `0001`). Don't reintroduce references to them.
- **Dates and times are stored as text**: `YYYY-MM-DD`, `HH:MM`, and UTC `YYYY-MM-DD HH:MM:SS` for timestamps.
- **The contact address** in `lib/contact.ts` is referenced by the privacy policy and terms pages; change it there only.

## Local environment

- `.env.local` sets only `AUTH_SECRET` and `STORMGLASS_API_KEY`, so local dev runs against `./local.db` with Nominatim geocoding, and reset emails go to the console.
- `.env*`, `local.db` and `.vercel/` are git-ignored.

## State at handover (2026-12-29)

- Working tree clean on `main`; last commit 2026-10-18 (`4b7e195`).
- Latest migration is `0003` (adds `marks.gps_encrypted` and `users.private_gps_enabled`). Whether it has been applied to production Turso is not recorded in the repo; check before relying on it.
- `scripts/` is an empty, untracked folder.
