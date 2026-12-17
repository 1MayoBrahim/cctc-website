# Centre Communautaire Tchadien du Canada — Website & Platform

Permanent rebuild of [cctc-td.ca](https://cctc-td.ca), migrating from WordPress + Elementor to a modern Next.js stack with a bilingual (FR/EN) marketing site, a test-only Stripe donation flow, member & volunteer management, and a custom in-tree admin CMS called **CCTC Studio**.

**Canonical plan:** [`docs/01-phase1-audit-and-plan.md`](./docs/01-phase1-audit-and-plan.md).

## Stack

| | |
|---|---|
| Framework | Next.js 15 (App Router, RSC, Server Actions) |
| Language | TypeScript (strict) |
| UI | Tailwind CSS v4 + Radix primitives + shadcn-style components |
| i18n | next-intl (`fr-CA` default, `en-CA` at `/en/*`) |
| DB + Auth | Supabase (Postgres + Auth + Storage), target region `ca-central-1` (unverified) |
| Payments | One-time CAD Stripe Checkout and webhook simulation only. No tax receipts or live payments. |
| Email | Resend — DNS lives at WHC.ca for `cctc-td.ca` |
| Hosting | Vercel |
| Tooling | Biome · Vitest · Playwright + axe-core · Sentry |

## Local setup

Use Node 24 and npm with the checked-in package-lock.json. See [DEVELOPMENT_STATUS.md](DEVELOPMENT_STATUS.md) for implemented features and release blockers. The stack overview includes planned integrations.

```bash
npm ci
# Create .env.local with NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.
# For public UI testing only, use http://127.0.0.1:54321 and local-test-only.
# Set NEXT_PUBLIC_SITE_URL to the public origin before building for release.
npm run dev
```

Keep private keys out of .env.example and browser code. No service key is needed for the public pages.
Run npm run check, npm run typecheck, npm test, npm run build, then npm run test:e2e (includes axe).
Playwright needs Chromium installed via npx playwright install chromium.
Test SQL only against disposable local instances. The db:push and db:types scripts target a linked project. Do not run them as local setup.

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

Read [the isolated staging checklist](docs/staging.md) first. Keep CCTC_INDEXING=false and STRIPE_TEST_MODE=false by default. Deployment and DNS changes require explicit approval.

Vercel: import the repo, set env vars (see `.env.example`), point the custom domain `cctc-td.ca` once the production build is reviewed. DNS A/AAAA records move from WHC to Vercel at launch; **MX records stay with WHC** so email keeps working. DKIM/SPF/DMARC TXT records for Resend go in the WHC DNS panel.

## Contributing

- **Branch from `main`.** PRs run lint + typecheck + build; unit and Chromium tests run on every PR.
- **Never** mark pre-launch content as the live site's data — placeholder content must be clearly flagged.
- Update the plan doc (`docs/01-phase1-audit-and-plan.md`) when scope changes; don't let it drift.
