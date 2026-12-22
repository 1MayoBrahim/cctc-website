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
| 4 — Homepage transformation | in progress — hero + services done; identity/impact/stories/events/news/get-involved/donate/partners still to do | — |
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

### Next-session kickoff checklist

Pick up here:
1. Read this file.
2. Read `CREATIVE_DIRECTION.md` to recall the direction.
3. Choose one of:
   - **Continue Phase 4** on the homepage — rebuild "Rejoignez la communauté du CCTC" as four distinct engagement pathways (member / volunteer / partner / donor) with per-card value propositions.
   - **Start Phase 5** by picking one public page (About / Services detail / Board) and giving it the same editorial treatment.
   - **Define new Supabase tables** for Projects, Impact, Stories so the remaining homepage sections have content to render — this is a prerequisite for §11 S03/S05/S06/S07.
   - **QA pass** on mobile breakpoints (360, 390, 430, 768, 1024).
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
