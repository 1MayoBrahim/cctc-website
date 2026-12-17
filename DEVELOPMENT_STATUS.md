# CCTC development status · 2026-12-16

## Handoff evidence

The supplied folder had no .git history or remote, CLAUDE.md or AGENTS.md. MASTER_PROMPT.md was empty. The Phase 1 plan still says awaiting approval. File timestamps show the manifest at 19:45, locale and Supabase helpers through 19:53, migration 0001 at 19:53 and README at 19:54. This places the handoff partway through Phase 2. The exact last Claude action and prior staging state cannot be reconstructed. Local commit 12574d4 preserves the supplied source before continuation.

The only page was a bilingual hero with an English scaffold notice and two dead links. Existing foundations include App Router, strict TypeScript, React 19, next-intl, Tailwind 4 tokens, reduced motion, focus styling, metadata, redirect rules, Supabase SSR and a GitHub workflow. Radix, Lucide, Framer Motion, React Hook Form and Zod are available. No logo, photos or font files were supplied. The WordPress audit scores in docs describe the old site.

Only three Supabase dependencies were installed. Lint, typecheck, unit, E2E, axe and build scripts could not start. CI expected a missing pnpm lock and used a conditional test job before checkout. The installed next-intl major lacks the imported hasLocale helper.

## Continuation

- Restored the npm lock and aligned CI to npm and Node 24. Read-only Biome checks, strict types, unit tests, production build and Chromium with axe now have explicit steps. No new application dependencies.
- Explicit French default and /en routes, deterministic language switch, localized titles and alternate URLs. Replaced the scaffold with navigation, original decorative SVG, contact links and a ten-area services directory. Existing hero copy retained. Donations CTA deferred until checkout exists. Service descriptions are editorial drafts for CCTC review. Referrals do not replace legal or health professionals.
- Split private environment parsing from browser imports. Public Supabase URL and anonymous key required, site origin defaults to localhost. Locale is fixed by routing. Stripe, Resend, Sentry and Upstash settings are reserved. No production credentials needed for UI checks.
- Session middleware preserves cookies, denies anonymous account access and checks Studio roles. Account access also checks the authenticated user server-side. Future Studio pages must repeat the role check. Unauthenticated requests now redirect to the localized sign-in page. Studio denies authenticated non-staff with 403.

## Local validation

Biome lint and check, TypeScript, nine Vitest cases, production build and seven Chromium tests passed. Nine public routes in both locales were checked for language, canonical URL, keyboard skip navigation, browser exceptions, horizontal overflow and axe WCAG A/AA rules at 360, 768 and 1280 px. Use localhost for the local Next server. A test bound to 127.0.0.1 redirected repeatedly during locale rewrites. Verify host handling in preview.

## Database and release risks

0001 defines 17 RLS-enabled tables, profile creation and staff helpers. Its grants allowed profile role changes, volunteer approval fields and internal intake data through self-service. Local follow-up 0002 narrows grants, audits role changes, limits staff notes and blocks direct event and newsletter inserts. Review both migrations together before any rollout. No linked database was queried or modified. Local CLI metadata does not verify region, migration history, grants, auth providers, backups or Storage policies.

Both migrations and supabase/tests/access.sql passed on isolated PostgreSQL 15 with mock auth.users and auth.uid(). This verifies a subset of privileges, not the deployed Supabase configuration. Migration 0003 provisions private buckets. Generated types and general audit triggers are outstanding. Local email confirmation and secure password changes are on, with a 12-character minimum for new passwords. TOTP remains off. No seed file. Verify published dates and public media visibility before loading real content.

## Foundation and design follow-up

- Local secrets are in ignored .env.local. The example contains blank key fields. Existing users can sign in with a password, see their authenticated email and sign out on this device. Magic links, Google login, staff MFA and member data remain open. No production settings changed.
- Playwright builds with loopback test settings. A simulated Auth server verified invalid login, successful login, reload, logout and guest redirects. Rebuild with npm run build before using npm start outside tests. Do not deploy test output.
- 0003 requires RLS and empty private buckets. Receipt reads require a unique path tied to the donor. Intake paths use the intake UUID followed by a slash and filename. Owners and assigned staff may read. Browser writes are closed. Server uploads, signed URL workflow and file validation remain open. All three migrations and both rollback suites passed with tests/postgres.sql simulating Auth and Storage tables. CI repeats these checks on disposable PostgreSQL. Never run that bootstrap against an existing project.
- Phase 3 started with design-system.html, shared action links, service navigation, account controls and ten bilingual deep links. Fonts still use system fallbacks. Brand and content sign-off are pending.

## Membership and public pages

- Added bilingual About, Mission, Board, membership, registration and password recovery routes. Navigation includes a collapsible mobile menu. The board page offers direct contact until a verified roster is available. Mission, vision, values and the membership notice need CCTC review.
- /inscription verifies a signup code and /mot-de-passe verifies a recovery code. The recovery session is isolated from browser cookies. Local templates under supabase/templates use the Supabase Token field. Before enabling either flow on a hosted instance, configure matching confirmation and recovery templates, email confirmation, delivery, throttling, OTP expiry and password rules. Test real delivery, expiry, replay and session revocation in staging. No hosted settings were changed.
- /devenir-membre/adhesion requires an authenticated account. Migration 0004 requires confirmed email, name and consent. The first application records the name on the profile, creates one pending row for the Toronto calendar year and writes an audit event for membership-v1. Repeated requests preserve the original decision. Keep the notice version in sync with lib/auth/membership.ts. No fee, automatic approval or renewal is inferred. A review dashboard is outstanding.
- All four migrations and three rollback suites passed with isolated PostgreSQL. Chromium used local Auth and REST simulations for registration, status, password recovery and login. Manual design review and real Supabase integration remain release gates.

## Priorities

1. Finish Phase 2 in a disposable Supabase stack. Test actual Auth, session expiry, assigned and unrelated staff, privacy boundaries and all policies in CI. Add private intake and receipt buckets, signed access, audit coverage, consent records and retention procedures. Review Law 25 and Canadian privacy obligations with counsel. Configure CSP, monitoring and rate limits. No compliance sign-off yet.
2. Validate the canonical domain (brief and plan differ), contact details, logo, licensed photos, typography and content. Complete design-system review, manual keyboard and screen reader checks, Lighthouse and cross-browser testing. Build reported 103 kB first-load JS. No measured LCP or CLS yet.
3. Validate mission, vision and values. Complete history, governance details and verified board, service details, events, six original posts, FAQ, contact and assistance forms. Validate standalone programs/projects scope. Many legacy redirects still target absent pages or differ from planned language and retirement rules. Add sitemap, robots, structured data and feeds.
4. Implement Stripe test checkout, verified idempotent webhooks, private receipts and donor portal before enabling payments. Then deliver membership review, volunteer workflows, booking, intake, newsletter confirmation and email. Server handlers must validate input, capacity and consent before writes.
5. Build Studio CMS, role-specific dashboards, partner and sponsor management and content migration. Confirm hosting and launch approvals before any deployment or DNS changes.
