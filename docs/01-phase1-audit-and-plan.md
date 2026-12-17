# CCTC Rebuild — Phase 1 Audit & Implementation Plan

**Project:** Centre Communautaire Tchadien du Canada (CCTC)
**Current site:** https://cctc-td.ca (WordPress + Elementor)
**Target stack:** Next.js (App Router) + Supabase + Stripe + CCTC Studio (custom CMS)
**Date:** 2026-12-16
**Status:** Awaiting plan approval before implementation

---

## 1. Phase 1 — Audit Findings

### 1.1 Organization

- **Legal name:** Centre Communautaire Tchadien du Canada (CCTC)
- **Status:** Registered Canadian charity, CRA #708321021RR0001
- **Registered address:** 111 Rue François-Souillard, Unité 25, Laval, QC H7N 5J7
- **Phone on site:** (514) 572-5566 (⚠️ `tel:` link in header is malformed — `tel:42348952`)
- **Email:** info@cctc-td.ca
- **Mission (from hero):** "Unis par nos racines, engagés pour notre avenir — Pour une intégration réussie et une communauté épanouie"
- **Primary language of content:** French (content is in French, but `<html lang="en-US">` and `og:locale=en_US` — SEO/a11y bug)
- **Target audience:** Chadian community in Canada; new arrivals; families; donors; volunteers

### 1.2 Current tech stack (detected)

| Layer | What's there |
|---|---|
| CMS | WordPress |
| Builder | Elementor 4.4.3 |
| SEO | Yoast SEO (XML sitemaps, schema.org JSON-LD) |
| Events | The Events Calendar (Tribe) |
| Donations | GiveWP |
| Commerce | WooCommerce (shop/cart/checkout/my-account pages exist, last touched 2020 — likely unused) |
| Theme | Charity template ("Sermone" sermon CPT, "Team" CPT, "Project" CPT all present as theme leftovers) |
| Host | WordPress (REST `/wp-json/` returns 503 — likely WAF/CDN blocking) |

### 1.3 Baseline Lighthouse (mobile, homepage)

| Category | Score |
|---|---|
| Accessibility | 88 |
| Best Practices | **50** |
| SEO | 85 |
| Agentic Browsing | 2 |
| CLS | **0.928** (target < 0.1) |

**Material issues to carry into the rebuild as "do not repeat":**

- Mixed HTTP content (1 insecure request on an HTTPS page).
- Massive CLS from Elementor layout and video popup injection.
- Missing meta description on homepage (Yoast fallback not set).
- 10+ accessibility link-name violations (event/post thumbnail anchors).
- Color contrast 3.55:1 (`#7889a4` on white) on event dates and address blocks.
- Heading order skipped (`<h3>` before `<h1>` in opening section).
- Donation amount input has a hidden label (fails form-label rule).
- Social icons link to empty hrefs (not crawlable, and open in `_blank` without accessible names).
- Logo image is served under-resolution (`img srcset` broken).

### 1.4 Content & information architecture (live)

**Real editorial pages worth preserving:**
- `/` (Accueil)
- `/about-us/`, `/notre-histoire/`, `/notre-mission/`, `/our-team/`, `/le-conseil-dadministration/`
- `/services/` + 5 service detail pages:
  - `/soutien-aux-familles/`
  - `/programmes-educatifs/`
  - `/initiatives-sociales-et-culturelles/`
  - `/accompagnement-a-lintegration-culturelle/`
  - `/amelioration-des-conditions-de-vie/`
- `/become-a-volunteer/`
- `/devenir-membre/`, `/formulaire-dadhesion/`
- `/contact-us/`
- `/faqs/`
- `/blog/` + 6 real posts (all French):
  - `comment-le-cctc-aide-les-nouveaux-arrivants-a-sintegrer`
  - `reussir-son-integration-au-canada-le-parcours-inspirant-de-amina`
  - `festival-culturel-tchadien-une-celebration-de-nos-racines-et-de-notre-diversite`
  - `soutien-scolaire-comment-le-cctc-accompagne-les-enfants-dans-leur-reussite-educative`
  - `entrepreneuriat-feminin-fatime-partage-son-succes-dans-lartisanat`
  - `volontariat-et-engagement-communautaire-pourquoi-et-comment-simpliquer`
- Donation campaign: `/donations/votre-soutien-change-des-vies/` (only CCTC-specific GiveWP campaign)

**Content to drop (theme demo leftovers, do NOT migrate):**
- Duplicate home variants: `/home/`, `/home-ampato/`, `/home-andrus/`, `/home-batura/`
- Gallery demos: `/gallery-masonry/`, `/gallery-justified/`, `/gallery-grid/`
- `/give-shortcodes/`, `/donation-history-2/`, `/our-priorites/`, `/our-priorites-details/` (English duplicates)
- All 8 `team/*` entries (placeholder people: Paul Smith, Andrew Bowe, Carla Culos, Alexandra Trab, Abbas Dadla, John Lincoln, Alisha Mahen, Dimassi Shatt)
- All 6 `project/*` entries (generic charity-theme demo projects)
- All 4 `event/*` entries (placeholder slugs: "uk-will-have-school-lesson", "excitement-from-a-quote-about-charity-2", "provide-pure-water-and-fresh-food-fo", "use-hashtags-to-support-online" — displayed on homepage with 2027 dates and a US address in Mitchell, SD; these are demo events, not real CCTC events)
- 6 demo donation campaigns (South African school, kids donations, etc.)
- Taxonomy slugs that are demo-only: `category/activity`, `category/enviroment` (sic), `category/helping`, `category/sports`, `category/vaccine`
- Sermon CPT (`sermone-*` sitemaps) — leftover from the charity theme
- WooCommerce `/shop/`, `/cart/`, `/checkout/`, `/my-account/` (not used, 2020 artifacts)

**Content gaps (the live site currently exposes):**
- Impact counters all read "0" in rendered HTML (counter animation never hydrated real numbers).
- Testimonials are duplicated in source (4 unique × 2 copies).
- "Our Partners" section exists but is empty.
- Footer links for "Contact", "Confidentialité", "Avis sur les Cookies" all point to `#`.
- Social icons all point to `#` (no real social links wired).

### 1.5 SEO signals to preserve

- 7 real URLs with established lastmod dates (homepage + 6 blog posts). These need 301 redirects to new slugs if slugs change.
- Yoast schema.org `WebPage` + `Organization` + `ImageObject` JSON-LD graph exists today; we will re-emit equivalents (plus `Charity`, `Event`, `Article`, `FAQPage`, `BreadcrumbList`) from Next.js.
- RSS feed `/feed/` and events iCal `/events/?ical=1` should continue to exist (reader subscriptions, calendar integrations).

---

## 2. Scope & Goals

### 2.1 Product goals

1. Public marketing site (bilingual FR/EN, with FR as default locale `fr-CA`).
2. **Community services management platform** — member registration, service intake (eligibility check, document upload, case notes), volunteer management, event registration, donation processing.
3. **CCTC Studio** — a custom admin CMS where staff edit pages, manage events/blog, review member applications, see donation ledger, assign volunteers. Built in-tree, not a separate app.
4. Donation processing via Stripe (one-time, monthly, in-honour cards), tax receipt emission (CRA-compliant), donor dashboard.
5. Awwwards-class visual identity and interaction design, grounded in Chadian cultural references (colors, patterns) without exoticizing.

### 2.2 Explicit non-goals

- No e-commerce (WooCommerce artifacts are dropped).
- No sermons / religious-media CPT.
- No multi-tenant / white-label.
- No AI chatbot in v1.

---

## 3. New Information Architecture

```
/ (Accueil)
├─ /qui-sommes-nous
│   ├─ /qui-sommes-nous/mission
│   ├─ /qui-sommes-nous/histoire
│   ├─ /qui-sommes-nous/conseil-administration
│   └─ /qui-sommes-nous/equipe
├─ /services
│   ├─ /services/soutien-aux-familles
│   ├─ /services/programmes-educatifs
│   ├─ /services/initiatives-sociales-et-culturelles
│   ├─ /services/accompagnement-a-lintegration
│   └─ /services/amelioration-des-conditions-de-vie
├─ /evenements
│   └─ /evenements/[slug]
├─ /blog
│   └─ /[slug]  (post permalinks preserved at root to keep 6 live URLs)
├─ /faire-un-don
│   ├─ /faire-un-don/[campaign]  (campaign-specific pages)
│   ├─ /faire-un-don/merci
│   └─ /faire-un-don/recu/[id]  (tax receipt)
├─ /devenir-membre        (public landing + /adhesion for the form)
├─ /devenir-benevole
├─ /contact
├─ /faq
├─ /compte                (member/donor dashboard — authed)
│   ├─ /compte/dons
│   ├─ /compte/recus
│   ├─ /compte/benevolat
│   └─ /compte/evenements
└─ /studio                (CCTC Studio admin — authed, role-gated)
    ├─ /studio/pages
    ├─ /studio/blog
    ├─ /studio/evenements
    ├─ /studio/membres
    ├─ /studio/benevoles
    ├─ /studio/dossiers    (service intake case files)
    ├─ /studio/dons
    ├─ /studio/partenaires
    └─ /studio/parametres

/en/* mirrors every public route. 301 from old English pages (`/about-us`, `/become-a-volunteer`, `/contact-us`, etc.) to `/en/*`.
```

---

## 4. Content Migration Plan

1. **Export real posts** via the live site's `/feed/` (RSS) and public HTML, keep the 6 real blog posts + the homepage copy + the 5 service detail pages + mission/history pages. Reauthor into MDX/Markdown stored in Supabase `content_pages` and `posts` tables.
2. **Rewrite service pages** against a shared "service" content model so cards, long-form content, eligibility criteria, and intake-form linkage are structured data (not free HTML).
3. **Discard** every theme-demo CPT (sermone, project, team, demo events, demo donations, demo team members, duplicate homes, galleries).
4. **Replace stock imagery** with original CCTC photography (community portraits, events, team) — a photo-shoot or community call is a dependency we should surface.
5. **301 redirect table** — ship with these at launch, enforced via `next.config.js` `redirects()`:

   | Old | New |
   |---|---|
   | `/about-us/` | `/en/about` (and canonical `/qui-sommes-nous`) |
   | `/contact-us/` | `/en/contact` |
   | `/become-a-volunteer/` | `/en/volunteer` |
   | `/our-team/` | `/qui-sommes-nous/equipe` |
   | `/notre-histoire/` | `/qui-sommes-nous/histoire` |
   | `/notre-mission/` | `/qui-sommes-nous/mission` |
   | `/le-conseil-dadministration/` | `/qui-sommes-nous/conseil-administration` |
   | `/donations/*` | `/faire-un-don/*` |
   | `/event/*` | 410 Gone (demo events) |
   | `/team/*`, `/project/*`, `/sermone*/*` | 410 Gone |
   | 6 real post slugs | preserved verbatim at root |

---

## 5. Technical Architecture

### 5.1 Stack

| Concern | Choice | Why |
|---|---|---|
| Framework | **Next.js 15 (App Router, RSC, Server Actions)** | Existing deps imply server-side Supabase; ISR for public content; strong SEO story |
| Language | **TypeScript (strict)** | |
| UI | **Tailwind CSS v4** + **shadcn/ui** base (customized) + **Radix primitives** | Headless accessibility primitives; shadcn gets us out of blank-canvas |
| Motion | **Framer Motion** + **GSAP** (for scroll choreography) | Awwwards-class interaction requires a scrubbed timeline library |
| Forms | **react-hook-form** + **Zod** | Validated end-to-end |
| DB | **Supabase Postgres** (already linked, ref `oiuqfcshoatajxcixikj`) | |
| Auth | **Supabase Auth** (magic link + password + Google) | |
| Storage | **Supabase Storage** (buckets: `media`, `intake-documents` (private), `receipts` (private)) | |
| Payments | **Stripe** (Checkout + Customer Portal + Payment Links for campaigns + webhooks) | |
| Receipts | PDF generation server-side (`@react-pdf/renderer`) signed and stored in private bucket | CRA-compliant data on receipt |
| i18n | **next-intl** | FR default, EN second; segment routing `/en/*` |
| Email | **Resend** (transactional) with React Email templates | |
| Observability | **Sentry** (errors) + **Vercel Analytics** / **PostHog** (product) | |
| Testing | **Vitest** (unit) + **Playwright** (E2E) + **axe-core** in Playwright for a11y | |
| Hosting | **Vercel** (preview deployments per PR) | |
| CI | **GitHub Actions**: lint, typecheck, unit, Playwright smoke, Lighthouse CI budget |

### 5.2 Repository layout

```
cctc/
├─ app/                        # Next.js App Router
│  ├─ (marketing)/             # public FR routes
│  ├─ en/(marketing)/          # public EN routes
│  ├─ (account)/compte/        # authed member/donor
│  ├─ studio/                  # authed admin (role-gated)
│  ├─ api/
│  │  ├─ stripe/webhook/
│  │  ├─ newsletter/
│  │  └─ receipt/[id]/
│  └─ layout.tsx, globals.css
├─ components/
├─ lib/
│  ├─ supabase/                # server + browser + middleware clients
│  ├─ stripe/
│  ├─ auth/                    # RBAC helpers
│  ├─ i18n/
│  └─ email/
├─ content/                    # MDX for marketing copy (version-controlled)
├─ supabase/
│  ├─ migrations/              # SQL migrations (currently empty)
│  ├─ functions/               # Edge Functions (webhooks, receipt gen, cron)
│  ├─ seed.sql
│  └─ config.jsonc             (already present)
├─ scripts/                    # content import / migration scripts
├─ tests/
└─ docs/
```

### 5.3 Data model (initial — SQL migrations to write in Phase 2)

```
-- auth.users  (Supabase-managed)

profiles                   -- extends auth.users
  id (uuid, PK, = auth.users.id)
  email, phone, locale, created_at
  role (enum: visitor, member, volunteer, staff, admin, super_admin)
  full_name, dob, address, city, province, postal, country
  arrival_date_canada     -- nullable; useful for newcomer programs
  languages (text[])

members                    -- membership record (1:1 with a profile, but optional)
  id, profile_id, status, membership_year, paid_at, amount_cents, card_id (nullable)

volunteers                 -- 1:1 with profile
  id, profile_id, status, availability (jsonb), skills (text[]), background_check_at

services                   -- editable catalog, mirrored by Studio
  id, slug, title_fr, title_en, summary_fr, summary_en, body_fr, body_en
  hero_media_id, published_at

service_intakes            -- a member applies for a service
  id, profile_id, service_id, status (enum), submitted_at
  payload (jsonb)          -- the form responses
  assigned_staff_id, case_notes (text[])

events
  id, slug, title_fr, title_en, starts_at, ends_at, location (jsonb)
  description_fr, description_en, capacity, hero_media_id, published_at

event_registrations
  id, event_id, profile_id (nullable for guests), guest_email, guest_name, status

posts                      -- blog
  id, slug, locale, title, excerpt, body_mdx, author_profile_id
  hero_media_id, published_at, category_id

post_categories

campaigns                  -- donation campaigns
  id, slug, title_fr, title_en, goal_cents, raised_cents (materialized)
  story_mdx_fr, story_mdx_en, hero_media_id, status

donations
  id, profile_id (nullable), stripe_payment_intent_id, stripe_customer_id
  campaign_id (nullable), amount_cents, currency, frequency (one_time | monthly)
  tax_receipt_id (nullable), in_honour_of (text), message (text), anonymous (bool)
  status, created_at

tax_receipts
  id, donation_id, receipt_number (year-sequential), issued_at
  pdf_storage_path, total_cents, address_snapshot (jsonb)

partners
  id, name, logo_media_id, url, order_index

media
  id, bucket, path, mime, width, height, alt_fr, alt_en, uploaded_by

pages                      -- CMS-editable marketing pages
  id, slug, locale, title, blocks (jsonb), seo (jsonb), published_at

audit_log                  -- append-only
  id, actor_id, action, entity_type, entity_id, diff (jsonb), at

newsletter_subscribers
  id, email, locale, confirmed_at, source
```

### 5.4 RLS policy sketch

- `profiles`: a user reads/updates their own row; staff/admin can read; super_admin can modify roles.
- `donations`, `tax_receipts`: owner can read theirs; staff can read all; nobody can delete.
- `service_intakes`: owner can read theirs; assigned staff can read/update; admin can reassign.
- `pages`, `services`, `events`, `posts`, `campaigns`, `partners`: public read for `published_at IS NOT NULL`; staff+ write.
- `media`: public bucket for marketing images; private bucket for `intake-documents` and `receipts` served via signed URLs.
- `audit_log`: no update/delete; insert by triggers; read admin+.

### 5.5 Stripe integration

- Checkout Sessions for one-time donations (preset + custom amount).
- Subscriptions for monthly giving (product: "Don mensuel CCTC", price created dynamically from the chosen amount).
- Customer Portal for members to manage monthly giving.
- Webhook endpoint at `/api/stripe/webhook` → verifies signature → inserts `donations` row, triggers `tax_receipts` worker (Supabase Edge Function) → generates PDF → emails via Resend.
- Store `stripe_customer_id` on `profiles` after first donation.

---

## 6. CCTC Studio — admin CMS

- Not a separate app. Mounted under `/studio/*`, protected by Supabase Auth + an RLS check on `profiles.role IN ('staff','admin','super_admin')`, with middleware redirect on fail.
- Built from the same shadcn/tailwind primitives as the public site — consistent look.
- Core screens (v1):
  - Pages editor (block-based: hero, prose, stats, testimonial, CTA, partner-grid, FAQ) writing to `pages.blocks` JSONB.
  - Blog editor (MDX with front-matter fields and media picker).
  - Events manager (create, publish, registration list export).
  - Members (search, approve, demote, export).
  - Volunteers (availability calendar, skill filter, assignment).
  - Service intake workflow (kanban: new → triage → in-service → closed, with case notes and file attachments).
  - Donations ledger (filter, export CSV, re-send receipt).
  - Partners & media library.
  - Audit log viewer.
- Server Actions for every mutation; no client-side service role keys.

---

## 7. Design direction (Awwwards-class, respectful)

- **Typography:** Editorial display + neutral text. Pairing: display `Fraunces` (serif, optical sizes) + text `Inter` or `Söhne`-alike. Headings in display, lighter tracking.
- **Palette:** rooted in the Chadian flag (blue `#002664`, yellow `#FECB00`, red `#C60C30`) de-saturated into an editorial system: deep navy `#0B1830`, warm paper `#F6F1E8`, ember `#C94436`, saffron `#E6B23B`, ink `#101418`. WCAG AA on every pairing (I'll produce a validator in the design-system package).
- **Motion:** scroll-linked reveals (not autoplay loops that bloat CPU), restrained parallax, 200–300 ms spring-ease micro-interactions, prefers-reduced-motion respected throughout.
- **Imagery:** real community portraits, documentary-style; no stock. Gradient duotone overlay on heroes to unify disparate photo quality.
- **Patterns:** subtle motif derived from Chadian textile / Sao geometry — used as section dividers, loading shimmers, print-receipt borders. Not decoration everywhere; one considered application per page.
- **Layout:** 12-col grid, generous whitespace, strong vertical rhythm, section headers in small caps with number index (`01 — Services`, `02 — Impact`, …).
- **Tone (FR):** warm, concrete, forward-looking. No charity-pity register. Short paragraphs.

A `design/` folder will contain tokens (`tokens.json`), a Figma spec link, and a `design-system.html` artifact showing every primitive.

---

## 8. Cross-cutting requirements

### 8.1 Accessibility (WCAG 2.2 AA, targeting AAA where cheap)

- All color pairs validated against WCAG; a CI check (`axe-playwright`) fails PR on regression.
- Every form field has a visible label; error messages announced via live regions; `aria-describedby` for hints.
- Focus ring is designed, not disabled.
- Reduced-motion: every scroll animation has a `@media (prefers-reduced-motion: reduce)` fallback.
- Keyboard: full tab order for nav, forms, carousel, modals, donation flow.
- Target size ≥ 24×24 CSS px (WCAG 2.2).
- Skip link to main content.

### 8.2 Privacy

- Québec **Loi 25 / PIPEDA** compliance: explicit cookie banner (categories: required, analytics, marketing), consent stored server-side on `profiles` (if authed) or as a first-party cookie (if guest), auditable change log.
- Privacy policy and cookie notice are real pages (today the live site 404s on both).
- Data minimization: intake forms only ask what each service needs, with per-field justification.
- Data retention policy documented; tax receipts retained 7 years (CRA requirement); intake docs purged on request subject to case-closed + N years.
- Right to access / rectification / deletion exposed in `/compte` under "Mes données".

### 8.3 Security

- All writes go through Server Actions or API routes; no service-role key in the browser.
- Supabase RLS on every table; CI test enforces `SELECT * FROM pg_tables WHERE rowsecurity = false` returns nothing in app schemas.
- Stripe webhook signature verification; idempotency on donation insert (unique `stripe_payment_intent_id`).
- Rate limiting via `@upstash/ratelimit` on newsletter, contact, donation-start, auth endpoints.
- CSP, HSTS, Permissions-Policy, Referrer-Policy via `next.config.js` headers. No `unsafe-inline`.
- Receipts and intake files served only through signed URLs scoped to the authenticated owner or assigned staff.
- Secret management: Vercel env vars for prod; `.env.local` git-ignored; `.env.example` committed.

### 8.4 Performance budget

- Lighthouse mobile targets at launch: Perf ≥ 90, Accessibility ≥ 98, Best Practices = 100, SEO = 100.
- CLS < 0.05 (vs. live site's 0.928).
- LCP < 2.0s on 4G.
- JS on homepage < 150 kB gzipped first-load; images via `next/image` (AVIF/WebP), fonts self-hosted with `font-display: swap` and subsetted to Latin + French extended.

### 8.5 SEO preservation

- Full sitemap at `/sitemap.xml` (Next.js dynamic).
- `robots.txt` served from `/app/robots.txt/route.ts`.
- JSON-LD on every page: `Organization` (with `Charity` sub-type), `WebSite`, `BreadcrumbList`, plus per-page: `Article`, `Event`, `FAQPage`, `DonateAction`.
- Open Graph + Twitter Card images rendered dynamically via `@vercel/og`.
- `hreflang` tags between FR ↔ EN for every translated page.
- 301 redirects per §4 table.

---

## 9. Phased delivery

| Phase | Deliverable | Gate |
|---|---|---|
| **1 — Audit & Plan** *(this document)* | Live-site audit, IA, data model, design direction, redirect table | Your approval to proceed |
| **2 — Foundations** | Next.js scaffolding, Tailwind + design tokens, Supabase migrations (schema + RLS), auth, i18n routing, CI, Sentry, Vercel preview, redirect table wired | Lighthouse ≥ 90 on an empty page; RLS tests green |
| **3 — Design system** | `design-system.html` artifact + component library (buttons, forms, card, hero, section header, nav, footer, partner grid, stat tile, testimonial, event card, post card) | a11y + visual sign-off |
| **4 — Public marketing site** | Home, Qui sommes-nous (×4), Services (index + 5 detail), Blog (index + post), Événements, Contact, FAQ, Devenir bénévole, Devenir membre, Faire un don (landing + campaign + merci) — FR + EN | Lighthouse budget met across all pages; axe-clean |
| **5 — Donations + Stripe** | Stripe Checkout (one-time + monthly), webhook, receipt generation, `/compte/dons` + `/compte/recus`, Customer Portal link, in-honour flow | End-to-end test donation in test mode; receipt PDF passes CRA fields |
| **6 — Member & volunteer platform** | Auth flows, member onboarding, volunteer sign-up + availability, event registration, service intake forms | E2E smoke tests pass |
| **7 — CCTC Studio** | Pages, blog, events, members, volunteers, intake kanban, donations ledger, partners, media, audit log | Staff training session |
| **8 — Launch** | Content migration finalized, DNS cutover, 301 redirects verified, old WP archived read-only, monitoring dashboards live | Post-launch Lighthouse audit matches budget |
| **9 — Post-launch** | Analytics review, iteration backlog, accessibility audit by an outside WCAG tester | — |

Each phase ends with a short review in this document's sibling `02-phase-N-review.md`.

---

## 10. Dependencies & open decisions

Things only you can decide — flagged so I don't guess:

1. **Branding assets.** Do you have the official logo in vector (SVG) and brand guidelines (colors, typography)? Everything on the live site is a rasterized `logo-final-cctc-modified.png` at low resolution.
2. **Photography.** Real community photos: do we have a library, or do we need to commission / organize a community shoot? This gates the "Awwwards-class" aesthetic — stock photos will not get us there.
3. **Real content:** real board members' names, real staff, real past events, real impact numbers (currently "0" on live site), real testimonial consent.
4. **Stripe account.** Which Stripe account to use (existing CCTC account or create new)? Canadian account for CAD processing. Live keys needed for Phase 5 gate.
5. **Supabase organization.** Linked project ref is `oiuqfcshoatajxcixikj` ("cctc") — is this the account we'll use in production, or is a new org/project needed for prod vs. staging?
6. **Vercel/hosting.** OK to deploy on Vercel? Preferred team/organization?
7. **Domain plan.** Will DNS for `cctc-td.ca` be moved to Vercel/Cloudflare, or stay with current registrar with records updated? When is cutover acceptable?
8. **Email sender.** `info@cctc-td.ca` — do we control DNS for SPF/DKIM/DMARC? Needed for Resend.
9. **Legal review of privacy/consent language.** Loi 25 says "clear and simple" — do we have counsel to review the French-language disclosures, or should I draft and flag for review?
10. **Data residency.** Supabase default regions include `ca-central-1`. Is Canadian residency a hard requirement? (Likely yes for PIPEDA/Loi 25 + charity donor data.)

---

## 11. First concrete next step (Phase 2 kickoff)

If this plan is approved, Phase 2 begins with:

1. Create `next.config.js`, `tsconfig.json`, `app/`, `tailwind.config.ts`, `biome.json` (or eslint+prettier), `package.json` updates for Next.js 15 + React 19.
2. Write `supabase/migrations/0001_init.sql` — schema + RLS + seed roles.
3. Set up Supabase Auth, SSR client, middleware session refresh.
4. Scaffold public layout (nav + footer stubs), i18n routing, redirect table.
5. Wire GitHub Actions: lint, typecheck, unit, Playwright smoke, Lighthouse CI.
6. Produce the design-tokens package + `design-system.html` artifact for sign-off before building real pages.

I will not start Phase 2 until you've reviewed §3 (IA), §5.3 (data model), §7 (design direction), and §10 (open decisions), and either approved or redirected.
