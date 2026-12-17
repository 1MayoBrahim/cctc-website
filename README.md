# Centre Communautaire Tchadien du Canada — Website & Platform

Permanent rebuild of [cctc-td.ca](https://cctc-td.ca), migrating from WordPress + Elementor to a modern Next.js stack with a bilingual (FR/EN) marketing site, Stripe donations with CRA-compliant tax receipts, member & volunteer management, and a custom in-tree admin CMS called **CCTC Studio**.

**Canonical plan:** [`docs/01-phase1-audit-and-plan.md`](./docs/01-phase1-audit-and-plan.md).

## Stack

| | |
|---|---|
| Framework | Next.js 15 (App Router, RSC, Server Actions) |
| Language | TypeScript (strict) |
| UI | Tailwind CSS v4 + Radix primitives + shadcn-style components |
| i18n | next-intl (`fr-CA` default, `en-CA` at `/en/*`) |
| DB + Auth | Supabase (Postgres + Auth + Storage), region `ca-central-1` |
| Payments | Stripe (Checkout + Subscriptions + webhooks) — Phase 5 |
| Email | Resend — DNS lives at WHC.ca for `cctc-td.ca` |
| Hosting | Vercel |
| Tooling | Biome · Vitest · Playwright + axe-core · Sentry |

## Local setup

Prerequisites: **Node 20+**, **pnpm 9+**, the **Supabase CLI** (`npm i -g supabase`), **Docker** (for local Postgres).

```bash
pnpm install
cp .env.example .env.local
# Fill in NEXT_PUBLIC_SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY from
# the Supabase dashboard: Settings → API. Leave Stripe/Resend/Sentry blank
# until those phases.

supabase start                 # starts local Postgres, Auth, Storage
supabase db push               # applies migrations/0001_init.sql
pnpm db:types                  # generates lib/supabase/database.types.ts

pnpm dev                       # http://localhost:3000
```

## Scripts

- `pnpm dev` — Next.js dev server
- `pnpm build` — production build
- `pnpm check` — Biome lint + format in one pass
- `pnpm typecheck` — strict TS check, no emit
- `pnpm test` — Vitest unit tests
- `pnpm test:e2e` — Playwright end-to-end
- `pnpm test:a11y` — accessibility suite (axe-core)
- `pnpm db:push` — apply Supabase migrations to the linked project
- `pnpm db:reset` — nuke and rebuild local DB from migrations
- `pnpm db:types` — regenerate TS types from the DB schema

## Project layout

```
.
├─ app/
│  ├─ [locale]/          Public marketing routes (FR default, /en/ for English)
│  ├─ layout.tsx         Root metadata only; locale layout wraps the HTML tree
│  └─ globals.css        Tailwind v4 entry + CCTC design tokens (plan §7)
├─ lib/
│  ├─ env.ts             Zod-validated env; throws on missing public vars
│  ├─ i18n/              next-intl routing/request/navigation
│  ├─ supabase/          server, client, middleware helpers
│  └─ utils.ts           cn() helper
├─ messages/             fr.json · en.json  (translation bundles)
├─ supabase/
│  ├─ config.jsonc       Supabase CLI config (linked to project `cctc`)
│  └─ migrations/        SQL migrations (0001_init.sql applied first)
├─ docs/
│  └─ 01-phase1-audit-and-plan.md  ← canonical plan
├─ middleware.ts         next-intl + Supabase session refresh + auth guards
├─ next.config.ts        Redirect table (plan §4), security headers, next-intl plugin
├─ biome.json            Lint + format config
└─ .env.example
```

## Deployment

Vercel: import the repo, set env vars (see `.env.example`), point the custom domain `cctc-td.ca` once the production build is reviewed. DNS A/AAAA records move from WHC to Vercel at launch; **MX records stay with WHC** so email keeps working. DKIM/SPF/DMARC TXT records for Resend go in the WHC DNS panel.

## Security posture

- All writes go through Server Actions / API routes. **No service-role key in the browser.**
- Row-Level Security is on for every app-schema table — see `supabase/migrations/0001_init.sql`.
- CSP, HSTS, Permissions-Policy, Referrer-Policy sent via `next.config.ts`.
- Stripe webhook signature verification is mandatory (Phase 5).
- Loi 25 / PIPEDA: cookie consent recorded on `profiles`, data-residency `ca-central-1`.
- Tax receipts kept 7 years (CRA requirement); intake docs purged on request.

## Contributing

- **Branch from `main`.** PRs run lint + typecheck + build; tests run when `tests/**/*.spec.ts` exists.
- **Never** mark pre-launch content as the live site's data — placeholder content must be clearly flagged.
- Update the plan doc (`docs/01-phase1-audit-and-plan.md`) when scope changes; don't let it drift.
