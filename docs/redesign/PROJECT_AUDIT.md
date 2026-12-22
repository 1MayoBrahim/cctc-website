# CCTC Project Audit

Baseline snapshot captured 2026-12-22 before the redesign begins. This file freezes what we're starting from.

## Stack

- **Frontend:** Next.js 15 (App Router, RSC), React 19, TypeScript strict, Tailwind v4 with `@theme` tokens, next-intl (fr-CA primary, en secondary).
- **Backend:** Supabase (project ref `oiuqfcshoatajxcixikj`, region `ca-central-1`), PostgreSQL with 24 committed migrations, RLS on every table, Supabase Auth with cookie sessions, Storage for media.
- **Payments:** Stripe (test-mode; real-mode cutover deferred).
- **Hosting:** Vercel, auto-deploy on push to `main`. Live at `cctc-website-red.vercel.app`.
- **Email:** Resend planned; WHC mail infrastructure present for cctc-td.ca domain.

## Public routes (fr; `/en/*` mirrors each)

Hero flows:
- `/` — homepage (hero + services + membership + news + partners + footer)
- `/qui-sommes-nous` — about shell
- `/qui-sommes-nous/mission` — mission/vision
- `/qui-sommes-nous/histoire` — history
- `/qui-sommes-nous/conseil-administration` — board (chair card + grid, Studio-managed)
- `/services` — service directory
- `/evenements`, `/evenements/[slug]` — events + detail
- `/blog`, `/blog/[slug]` — news + detail
- `/pages`, `/pages/[slug]` — CMS pages
- `/faq` — questions
- `/contact` — contact form + info
- `/confidentialite` — privacy
- `/infolettre` — newsletter signup

Conversion flows:
- `/devenir-membre`, `/devenir-membre/adhesion` — membership
- `/devenir-benevole` — volunteer
- `/faire-un-don`, `/faire-un-don/merci` — donation + thank-you
- `/demande-service` — service intake
- `/inscription-evenement` — event registration

Auth:
- `/connexion` — sign in
- `/inscription` — sign up
- `/mot-de-passe` — reset
- `/compte` — member dashboard

Studio (staff/admin/super_admin):
- `/studio`, `/studio/accueil`, `/studio/benevolat`, `/studio/conseil`, `/studio/contenu`, `/studio/journal`, `/studio/medias`, `/studio/pages-avancees`, `/studio/partenaires`, `/studio/services`, `/studio/suivi`

## Design tokens in play today

Defined in `app/globals.css` under `@theme`:

- **Ink** (navy): 950 (dominant dark), 800, 700.
- **Paper** (cream/off-white): 50, 100, 200.
- **Ember** (red): 600, 700 — primary CTA and accents.
- **Saffron** (yellow): 500, 600 — eyebrow accents, secondary highlight.
- **Fog** (muted neutral): 500, 700.
- **Easing:** `--ease-brand: cubic-bezier(.22,.61,.36,1)`.
- **Container:** `--container-xl: 1200px` override (so `max-w-xl` in this project ≠ Tailwind default 576px).
- **Fonts:** Fraunces (display serif, local variable), Inter (body sans, local variable).

The ink/saffron/ember triad references the Chadian flag (blue/yellow/red) obliquely. The palette is competent but under-committed — saffron and ember appear only as accents, never as surface colors, so the site reads as 95% navy + cream.

## Component library

Hand-rolled, no UI kit. Notable components:
- `components/site-shell.tsx` — Header, Footer.
- `components/action-link.tsx` — primary CTA pill (ember-shadowed, hover-lifted).
- `components/performance.tsx` — hero photo frame (quarter-circle clip + saffron star medallion).
- `components/service-index.tsx` — services grid (navy section, 2-col icon list).
- `components/partners.tsx` — partners/sponsors grid (3-col tiled cards with saffron corner tick).
- `components/board-roster.tsx` — chair featured card + 3-col member grid with monogram placeholder.
- `components/blog.tsx` — shared `Cover` for article thumbnails (asymmetric border-radius, hover scale).
- `components/latest-news.tsx` — homepage news row.
- `components/editorial.tsx` — blog and events listing shell with eyebrow.

## Supabase content tables (public-facing)

Each has RLS (`status='published'` for anon reads; `is_staff()` for writes) and a public-read grant:
- `services`, `events`, `posts`, `pages`, `campaigns`, `partners`, `post_categories`, `media`, `board_members`, `studio_media`, `homepage_overrides` (via `liveHome`).

## Known operational gaps

- Studio writes work at the SQL level (RLS verified) but the user hit a scenario this session where a form appeared to not submit — diagnostic pending.
- No Projects/Programs table yet; the brief's "Featured Programs" section needs one or has to reuse `pages` or `campaigns`.
- No Impact/Metrics table; the brief calls for verified impact numbers only — until a staff member supplies verified counts, this section must be rendered qualitatively or hidden.
- No Stories/Testimonials table; same rule — no fabrication.
- No image-generation pipeline hooked up; photography has to come from real approved assets.

## Baseline build

Not re-run in this session; the site is live on Vercel so the current build is green. First Phase-3 commit will run `npm run build` locally to confirm the new foundation doesn't regress.
