# CCTC development status · 2026-12-16

## Handoff evidence

The supplied folder had no .git history or remote, CLAUDE.md or AGENTS.md. MASTER_PROMPT.md was empty. The Phase 1 plan still says awaiting approval. File timestamps show the manifest at 19:45, locale and Supabase helpers through 19:53, migration 0001 at 19:53 and README at 19:54. This places the handoff partway through Phase 2. The exact last Claude action and prior staging state cannot be reconstructed. Local commit 12574d4 preserves the supplied source before continuation.

The only page was a bilingual hero with an English scaffold notice and two dead links. Existing foundations include App Router, strict TypeScript, React 19, next-intl, Tailwind 4 tokens, reduced motion, focus styling, metadata, redirect rules, Supabase SSR and a GitHub workflow. Radix, Lucide, Framer Motion, React Hook Form and Zod are available. No logo, photos or font files were supplied. The WordPress audit scores in docs describe the old site.

Only three Supabase dependencies were installed. Lint, typecheck, unit, E2E, axe and build scripts could not start. CI expected a missing pnpm lock and used a conditional test job before checkout. The installed next-intl major lacks the imported hasLocale helper.

## Continuation

- Restored the npm lock and aligned CI to npm and Node 24. Read-only Biome checks, strict types, unit tests, production build and Chromium with axe now have explicit steps. No new application dependencies.
- Explicit French default and /en routes, deterministic language switch, localized titles and alternate URLs. Replaced the scaffold with navigation, original decorative SVG, contact links and a ten-area services directory. Existing hero copy retained. Donations CTA deferred until checkout exists. Service descriptions are editorial drafts for CCTC review. Referrals do not replace legal or health professionals.
- Split private environment parsing from browser imports. Public Supabase URL and anonymous key required, site origin defaults to localhost. Locale is fixed by routing. Resend is used for newsletter confirmation. Stripe, Sentry and Upstash remain pending. No production credentials needed for UI checks.
- Session middleware preserves cookies, denies anonymous account access and checks Studio roles. Account access also checks the authenticated user server-side. Future Studio pages must repeat the role check. Unauthenticated requests now redirect to the localized sign-in page. Studio denies authenticated non-staff with 403.

## Local validation

Biome lint and check, TypeScript, 17 Vitest cases, production build and 30 Chromium tests passed. Twelve public routes in both locales were checked for language, canonical URL, keyboard skip navigation, browser exceptions, horizontal overflow and axe WCAG A/AA rules at 360, 768 and 1280 px. Use localhost for the local Next server. A test bound to 127.0.0.1 redirected repeatedly during locale rewrites. Verify host handling in preview.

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
- /devenir-membre/adhesion requires an authenticated account. Migration 0004 requires confirmed email, name and consent. The first application records the name on the profile, creates one pending row for the Toronto calendar year and writes an audit event for membership-v1. Repeated requests preserve the original decision. Keep the notice version in sync with lib/auth/membership.ts. No fee, automatic approval or renewal is inferred. Review is available in Studio.
- All four migrations and three rollback suites passed with isolated PostgreSQL. Chromium used local Auth and REST simulations for registration, status, password recovery and login. Manual design review and real Supabase integration remain release gates.

## Outreach, publishing and Studio

- /contact accepts general and assistance requests. Consent is required in the server action. Only administrators can read or close these requests in /studio. Do not collect documents or medical or legal details. Set a retention period, privacy disclosures and escalation procedures before collecting real information. The server uses SUPABASE_SERVICE_ROLE_KEY only for the form workflows. The database limits contact submissions to three per normalized email per 15 minutes. Additional abuse protection remains a launch task.
- /infolettre uses RESEND_API_KEY, RESEND_FROM_NAME, RESEND_FROM_EMAIL and the configured NEXT_PUBLIC_SITE_URL. Verify the sender and public origin before testing delivery. The email carries separate random confirmation and unsubscribe codes. Only digests are stored. Confirmation expires in 24 hours. Requests have a five-minute cooldown and a rolling limit of 30 distinct addresses per 15 minutes. Delivery failure requires retry after cooldown. Opted-out addresses cannot automatically rejoin. Bulk campaigns and handling lost opt-out codes are outstanding. Tests simulated mail delivery.
- /devenir-benevole collects availability and skills after sign-in. A verified account and consent are required. Keep the volunteer-v1 audit version in sync with lib/auth/reviews.ts. Studio permits staff to review other applicants and administrators to manage inbox status. Each queue shows up to 25 entries. Add pagination, notifications, and broader CMS pages in a later pass. Approving an application updates the relevant record and does not grant staff privileges.
- /blog and /evenements read published Supabase records, with twelve per page. French is the fallback for untranslated events. News is locale-specific. Switching languages on an article opens the other news index because translations have no shared key. Bodies render as plain text. Real imports, media, rich text and event booking remain open.
- Migrations 0005 through 0008 add outreach records, review auditing, publication date checks and volunteer consent. Test all eight together on staging before launch. The isolated PostgreSQL suite ran against mock Auth and Storage schemas. Browser integrations used HTTP fixtures. No hosted DB, emails or production deployments were used.

## Priorities

1. Finish Phase 2 in a disposable Supabase stack. Test actual Auth, session expiry, assigned and unrelated staff, privacy boundaries and all policies in CI. Add private intake and receipt buckets, signed access, audit coverage, consent records and retention procedures. Review Law 25 and Canadian privacy obligations with counsel. Configure CSP, monitoring and rate limits. No compliance sign-off yet.
2. Validate the canonical domain (brief and plan differ), contact details, logo, licensed photos, typography and content. Complete design-system review, manual keyboard and screen reader checks, Lighthouse and cross-browser testing. Build reported 103 kB first-load JS. No measured LCP or CLS yet.
3. Validate mission, vision and values. Complete history, governance details and verified board, service details, original events, six original posts and FAQ. Validate standalone programs/projects scope. Many legacy redirects still target absent pages or differ from planned language and retirement rules. Add sitemap, robots, structured data and feeds.
4. Implement Stripe test checkout, verified idempotent webhooks, private receipts and donor portal before enabling payments. Then deliver event booking, intake, volunteer scheduling and transactional notifications. Server handlers must validate input, capacity and consent before writes.
5. Expand Studio with CMS editing, role-specific dashboards, partner and sponsor management and content migration. Confirm hosting and launch approvals before any deployment or DNS changes.
