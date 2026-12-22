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
| 3 — Design foundation | in progress | — |
| 4 — Homepage transformation | not started | — |
| 5 — Public page redesign | not started | — |
| 6 — Authenticated interfaces | not started | — |
| 7 — Photography & motion | not started | — |
| 8 — QA | not started | — |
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
- Began Phase 3 (design foundation) — see next entry once first commit lands.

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
