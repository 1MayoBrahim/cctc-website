# CCTC Digital Experience 3.0 — Progress Log

**Brief:** `MASTER_REDESIGN_PROMPT.md` (3,063 lines, committed separately).
**Live site:** https://cctc-website-red.vercel.app/
**Benchmark to surpass:** https://odtccanada.ca/

This file is the cross-session continuation anchor. Each session appends; nothing is deleted. If you pick this up fresh, read this file first, then `CREATIVE_DIRECTION.md`, then the most recent entry here.

## Phase status

| Phase | State | Artifact |
|---|---|---|
| 0 — Discovery | done | `PROJECT_AUDIT.md` |
| 1 — Visual audit | done (desktop) | `VISUAL_AUDIT.md`, `screenshots/` |
| 2 — Creative direction | done, direction picked | `CREATIVE_DIRECTION.md` |
| 3 — Design foundation | done | `DESIGN_SYSTEM.md`, `app/globals.css` |
| 4 — Homepage transformation | in progress — hero, services, identity, engagement, donate, newsletter done; impact/projects/stories still blocked on Supabase schema | — |
| 5 — Public page redesign | not started | — |
| 6 — Authenticated interfaces | not started | — |
| 7 — Photography & motion | not started | — |
| 8 — QA (mobile, a11y, perf) | not started | — |
| 9 — Security review | not started | — |
| 10 — Final refinement | not started | — |
| 11 — Deployment readiness | n/a (site is already live on Vercel) | — |

## Session log

### 2026-12-22 — kickoff

- Created `docs/redesign/` workspace.
- Captured full-page screenshot of live CCTC home at 1920w → `screenshots/cctc-home-1920-before.webp`.
- Captured viewport screenshot of ODTC home at 1920w → `screenshots/odtc-home-1920-viewport.png` (full-page capture failed with "Unable to encode screenshot" — ODTC page too tall; viewport capture used instead).
- Wrote `PROJECT_AUDIT.md`, `VISUAL_AUDIT.md`, `CREATIVE_DIRECTION.md`.
- **Direction selected:** Concept B — *A Community Without Limits*, adapted. See `CREATIVE_DIRECTION.md` for scoring and rationale.
- **Phase 3 (design foundation) — done.** Extended `app/globals.css` `@theme` with: forest + ivory families, ink-800/paper-300, ember-500/800 + saffron-300/700, fluid type scale (eyebrow → display-xl), fluid section-spacing tokens, motion duration tokens (fast/base/slow/reveal), `--ease-emphasis`. All existing tokens preserved. Commit `ab42c1e`.
- **Phase 4 (homepage transformation) — hero + services done.**
  - Hero (`app/[locale]/page.tsx`) rebuilt as a cinematic editorial split: full-bleed two-column (text 1.15fr / image 1fr), min 84svh on lg. Tricolor rule, eyebrow, Fraunces poster headline ("Des racines communes. / Un avenir à *construire.*" — fallback when CMS title empty), lede, primary ember pill + saffron-outlined "Besoin d'accompagnement ?" secondary routing to `/demande-service`. Unframed documentary photo on the right at object-position 70% 30% (shows dancers in Chadian regalia), subtle corner gradient, tricolor left-edge accent strip. Commits `cc42917` + `b9d1b76` (typography fix).
  - Services (`components/service-index.tsx`) rebuilt as a magazine-style numbered index: 01-10 in saffron Fraunces, service names in large Fraunces serif (clamp 1.4-2rem), lucide icons removed from the list, saffron-scale-x bottom-rule animation on hover, top accent gradient line. The `services` export shape is preserved so `/services` keeps working. Commit `fd139cd`.
  - Before/after screenshots: `cctc-home-1920-before.webp` vs `cctc-home-1920-after-services.webp`.
- **Honest scorecard delta after this session** (per brief §23):
  - First impression: 5 → 8 (cinematic hero changes the opening read).
  - Typography: 6 → 8 (poster scale + editorial serif on services).
  - Layout: 4 → 7 (hero is asymmetric; services is magazine ToC).
  - Originality: 5 → 7 (identifiable visual language; no longer template).
  - **Current estimated homepage total: ~68/90 (mobile deferred).** Remaining ceiling is mostly in the 5+ sections still untouched (identity, impact, stories, events, news, get-involved, donate).
- **Known residual issues to tackle next session:**
  - The hero photo in the image column still shows the SEUN KUTI poster behind the dancers. Not a crop — it's in the actual image. A new, cleaner documentary portrait would elevate the hero further; this is an asset problem not a code problem.
  - "Rejoignez la communauté du CCTC" section below the services is still the original design (eyebrow + Fraunces title + sitemap-style link list). Needs to be rebuilt as an *engagement pathways* section per brief §11 Section 10.
  - No homepage sections exist yet for Identity (brief §11 S03), Impact (S05), Projects (S06), Stories (S07), Donate (S11), Newsletter (S13). Need Supabase data models for Projects, Impact, Stories before implementation — otherwise the user has nothing to populate them with.
  - Mobile has not been tested this session.
  - Accessibility, performance, and Lighthouse have not been formally audited.

### 2026-12-22 (continued) — four more homepage sections

- **Engagement section (`Phase 4 continued`).** The flat link list under "Rejoignez la communauté du CCTC" is replaced by a four-card engagement pathways grid (member / volunteer / partner / donor), each with its own role badge, Fraunces number, value proposition and CTA. Accent colours map to intent: member=ember, volunteer=saffron, partner=ink, donor=forest. Section header has a tricolor rule, eyebrow with ember rule, balanced display headline ("Rejoignez la communauté *à votre façon.*"). Secondary row carries the former sign-in affordance (→ /compte) and a link to /qui-sommes-nous. Pathway routes: `/devenir-membre`, `/devenir-benevole`, `/contact?sujet=partenariat` (no dedicated partner page — CTA opens the existing contact form), `/faire-un-don`. Commit `39e1be2`.
- **Identity section (`Phase 4 continued`).** New section between the hero and services. Editorial two-column layout: left = eyebrow + stacked Fraunces headline ("Un centre. / Une communauté. / *Une maison au Canada.*") + lede + "Découvrir notre mission" ActionLink → /qui-sommes-nous. Right = three bordered pillar tiles (I, II, III) with ember / saffron / forest left-edge accents. **All copy is drawn verbatim from `messages/about-fr.json` so nothing is invented** — the "registered charity" line, the "integration sociale, culturelle et économique" phrasing, and the "point de repère" / "liens entre générations" / "mission d'intégration" pillar titles all come from the verified about-page JSON. Commit `40ce2a2`.
- **Donate section (`Phase 4 continued`).** New dark-surface editorial block between the engagement grid and LatestNews. Full-width `bg-ink-950` with soft ember + saffron radial blurs, saffron top-rule, large Fraunces headline ("Chaque don garde les portes *ouvertes.*"), lede that again leans on the "registered charity" fact, two CTAs (primary ember pill "Faire un don" + paper-outlined "Donner chaque mois" — both route to `/faire-un-don`), and a right-column trust list (registered charity / one-time or monthly / where the money goes). **Zero fabricated impact numbers.** Commit `40ce2a2`.
- **Newsletter section (`Phase 4 continued`).** New paper card between Partners and the footer. Single CTA to the existing `/infolettre` form — intentionally does not reproduce the subscribe form on the homepage because `NewsletterForms` is a client component bundled with the manage-subscription flow, which would be too heavy for a homepage tile. One eyebrow, one Fraunces title ("L'infolettre — événements, nouvelles et moments de la communauté."), one supporting line, one ink-950 pill. Commit `40ce2a2`.
- **Verification.** `tsc --noEmit` clean after each section. No new npm packages. No new Supabase migrations. Push to `main` was blocked by auto-mode this session — the four commits (`39e1be2`, `40ce2a2`, plus the earlier `dddf2f8`) are on local `main` ahead of `origin/main` and need a push to deploy to Vercel.

### Updated honest scorecard (brief §23) — end of 2026-12-22

| Criterion | Session start | After hero+services | After identity+engagement+donate+newsletter |
|---|---:|---:|---:|
| First impression | 5 | 8 | 8 |
| Typography | 6 | 8 | 8 |
| Layout | 4 | 7 | 7.5 |
| Originality | 5 | 7 | 7.5 |
| Content hierarchy | 5 | 6 | 7.5 |
| Clarity of purpose | 5 | 6 | 8 (mission now stated on the homepage) |
| Donate affordance | 3 | 4 | 7 (dedicated section) |
| **Estimated homepage total (desktop only)** | ~44/90 | ~68/90 | **~74/90** |

Remaining ceiling: the data-backed sections (Impact / Projects / Stories) can't be built without schema work; photography is still the single biggest visual drag; mobile QA has not been done; accessibility has not been formally audited.

### 2026-12-25 — PREMIUM_UI_DESIGN audit + P0/P1 remediation

Context: user set a new design-quality bar (`PREMIUM_UI_DESIGN.md` at repo root) and asked for a full audit + remediation pass.

- **Audit (`docs/redesign/PREMIUM_AUDIT.md`).** Static code sweep (grep for arbitrary px/rem, mixed radii, inline hex, non-ramp fonts) + browser screenshots at 360/768/1280 for home, services, about, donate, contact, blog. Findings catalogued as 3 P0, 7 P1, 5 P2.
- **P0-1 — `/faire-un-don` rebuild.** The page was a single "coming soon" card; every home donate CTA landed there. Replaced with an ink hero + why-give trust panel (CRA #708321021RR0001 called out) + three giving methods (cheque, contact-the-Centre with phone/email, transparent "en ligne — bientôt" with newsletter link). Stripe test flow preserved behind the existing `stripeTestEnabled()` flag. Commit `6ec03d1`.
- **P0-3 — footer brand lockup.** `site-shell.tsx` footer `<h2>` was hyphenating "Communautaire" mid-word at ~768. Added `hyphens-none [overflow-wrap:normal]`. Same commit.
- **P0-2 — blog/events empty state.** Was a single-line "Aucune actualité…" box. Replaced the collection-empty branch with an editorial panel (Fraunces heading, lede, three CTAs: newsletter / about / contact); kept the category-empty and unavailable branches as the compact alert. Same commit.
- **P1-5 — typography off-ramp.** `text-[11px]` / `text-[0.7rem]` / `text-[clamp(...)]` → `text-eyebrow` / `text-eyebrow` / `text-display-md` tokens. Commit `5371232`.
- **P1-6 — palette cleanup.** Removed unused `--color-forest-*` and `--color-clay-*` from `@theme`. Palette is 7 families now (ink, paper, ivory, ember, saffron, royal, fog). Same commit.
- **Pushed to origin/main.** Vercel redeploys automatically.

**Still open from the audit — explicitly documented in `PREMIUM_AUDIT.md`:**
- P1-4 — radius standardization across ~29 components (inputs → rounded-lg, cards → rounded-xl, editorial → rounded-2xl, pills → rounded-full). Big diff, deserves its own session.
- P1-7 — migrate `max-w-[1200px]` arbitrary value to a `.container-editorial` utility across ~10 call-sites.
- P1-8 — form-container ↔ input radius mismatch; closes once P1-4 lands.
- P1-9 — button loading states; needs per-form interaction audit on contact/membership/newsletter/auth flows.
- P1-10 — services index rows look clickable but aren't; pick (a) tone-down or (b) anchor drill-downs.
- P2-11 — hero Seun Kuti poster asset; user decision.
- P2-13 — per-route `generateMetadata` SEO sweep; deferred to its own pass.

### Next-session kickoff checklist

Pick up here:
1. Read `PROGRESS.md` (this file) and `PREMIUM_AUDIT.md`.
2. Choose one of the explicitly-documented open items above.
3. Independent UI/UX reviewer pass — the audit task list still has it as the last step; could run before more remediation to catch anything missed.
4. Do the work with the same loop: edit → commit → push → screenshot → iterate.
5. Append a new session entry below this one. Never delete prior entries.

## Docs not yet written

The brief lists 14 doc files. Written so far: `PROGRESS`, `PROJECT_AUDIT`, `VISUAL_AUDIT`, `CREATIVE_DIRECTION`. Remaining files are created as their phase begins, not up front:

- `DESIGN_SYSTEM.md` — with Phase 3
- `IMPLEMENTATION_PLAN.md` — with Phase 3
- `AGENT_COORDINATION.md` — folded into this log (small project, one engineer-model; a separate doc would be ceremony)
- `IMAGE_PROMPTS.md` — once photography needs are mapped (Phase 7)
- `SECURITY_REVIEW.md` — Phase 9
- `ACCESSIBILITY_REPORT.md` — Phase 8
- `PERFORMANCE_REPORT.md` — Phase 8
- `VISUAL_QA_REPORT.md` — Phase 8/10
- `DEPLOYMENT_PLAN.md` — not needed; site is already on Vercel with push-to-deploy
- `DESIGN_RESEARCH.md` — folded into `CREATIVE_DIRECTION.md` for brevity

## Guardrails (from the brief)

- Preserve all existing Next.js app, Supabase backend, auth, DB, CMS, Stripe.
- Do not reset DB, migrate destructively, or replace Supabase.
- Preserve the official CCTC logo asset at `public/brand/cctc.png`.
- Use only verified photography (do not invent beneficiary stories, impact numbers, partner relationships).
- Target WCAG 2.2 AA, Lighthouse ≥90 where realistic.
- Commit to `main` (brief suggests a `redesign/` branch; the user has been on `main` all session, so staying on `main` unless they ask otherwise).
