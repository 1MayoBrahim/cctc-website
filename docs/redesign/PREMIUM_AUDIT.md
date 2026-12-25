# PREMIUM_AUDIT.md — 2026-12-25

Audit against [`PREMIUM_UI_DESIGN.md`](../../PREMIUM_UI_DESIGN.md) across all public routes.

Evidence captured in `screenshots/audit-2026-12-25/` (home at 360/768/1280, services/about/donate/contact/blog at 1280) plus static grep over `components/` and `app/`.

Findings are grouped P0 (ship blockers — must fix now), P1 (quality bar — should fix this pass), P2 (documented / deferred — out-of-scope or asset-dependent).

---

## P0 — ship blockers

### P0-1 · `/faire-un-don` is a bare placeholder
- **Evidence:** `screenshots/audit-2026-12-25/donate-1280.webp` — above-the-fold is a single ivory card: "Les dons en ligne ne sont pas encore ouverts."
- **Rule violated:** §9 (no placeholders), §10 (no unfinished interactions).
- **Why this is P0:** The home-page hero + Donate section + footer all route visitors here. The engagement grid also sends "donateur" clicks here. Every CTA in the site's conversion funnel lands on a dead page.
- **Remediation:** Rebuild `/faire-un-don` as a real editorial donate landing with (a) the CCTC mission in one line, (b) offline-giving instructions (cheque payable to "Centre Communautaire Tchadien du Canada," mailing address, e-transfer instructions if confirmed), (c) registered-charity trust box (CRA #708321021RR0001, tax-receipt language), (d) a transparent "Dons en ligne" subsection stating Stripe is being set up and inviting newsletter signup or contact. No fabricated impact numbers.

### P0-2 · `/blog` empty-state is unprofessional
- **Evidence:** `screenshots/audit-2026-12-25/blog-1280.webp` — "Aucune actualité n'est publiée pour le moment." This is linked from the primary nav as "Actualités".
- **Rule violated:** §9 (no placeholders), §8 (grounded copy).
- **Why this is P0:** The blog is nav-linked. A visitor looking for proof-of-life hits an empty page.
- **Remediation:** Either (a) migrate the 6 verified blog posts flagged in project memory, or (b) replace the empty state with a composed editorial holding page: "Nous préparons de nouvelles publications" with a newsletter signup, a link to upcoming events, and a link to About. Keep it short, keep it dignified.

### P0-3 · Footer brand lockup hyphenates at tablet
- **Evidence:** `screenshots/audit-2026-12-25/home-768.webp` — footer title renders as "Centre Communautair-e Tchadien du Canada" (hyphenated mid-word).
- **Rule violated:** §4 (component polish), §2 (typography discipline).
- **Why this is P0:** This is the organization's name, in the brand lockup, visibly broken on a common breakpoint.
- **Remediation:** Apply `hyphens-none` and tighten the lockup container's width behavior. Non-breaking spaces or a `white-space: nowrap` on the brand text at the correct line-break boundary.

---

## P1 — quality bar (fix this pass)

### P1-4 · Inconsistent border radii across components
- **Evidence (grep):** `components/block-fields.tsx` uses `rounded-md` on inputs; `components/attendance-fields.tsx` uses `rounded-lg` on inputs; `components/cms-form.tsx` mixes `rounded-md` and `rounded-lg` within the same file. Cards jump between `rounded-lg`, `rounded-xl`, and `rounded-2xl` with no documented hierarchy.
- **Rule violated:** §4 (component language — shared radius).
- **Remediation:** Publish radius rules in `docs/redesign/DESIGN_SYSTEM.md` and migrate:
  - Inputs, buttons, selects → `rounded-lg`
  - Content cards (member cards, event cards, service rows) → `rounded-xl`
  - Editorial cards (donate card, newsletter CTA, large container panels) → `rounded-2xl`
  - Pills, badges, avatars → `rounded-full`
- Replace `rounded-[2px]` in `components/site-shell.tsx:82`.

### P1-5 · Off-ramp typography values
- **Evidence (grep):**
  - `components/board-roster.tsx:168` → `text-[11px]`
  - `components/upcoming-events.tsx:96` → `text-[0.7rem]`
  - `components/board-roster.tsx:61` → `text-[clamp(2.75rem,8vw,5.5rem)]` (custom clamp outside ramp)
- **Rule violated:** §2 (single published type ramp).
- **Remediation:** Replace with existing `--text-eyebrow`, `--text-caption`, or `--text-display-xs/sm/md/lg` tokens. If none fits, add one to `@theme` with a documented purpose.

### P1-6 · Residual palette tokens (`forest-*`, `clay-*`) unused
- **Evidence:** `app/globals.css:69-72` defines `--color-forest-700`, `--color-forest-900`, `--color-clay-500`, `--color-clay-700` with the comment "kept only to avoid breaking any lingering reference; not used on homepage any more". Grep confirms no `.tsx`/`.ts` reference to these classes.
- **Rule violated:** §3 (small, disciplined palette).
- **Remediation:** Delete the four token lines from `@theme`. Palette shrinks from 9 → 7 families.

### P1-7 · `max-w-[1200px]` arbitrary-value repetition
- **Evidence (grep):** at least 10 occurrences across `app/[locale]/page.tsx` and `components/about-page.tsx`.
- **Rule violated:** §1 (no arbitrary spacing values); also defeats the point of the `--container-xl: 1200px` token already in `@theme`.
- **Remediation:** Tailwind v4 reads `--container-xl` from `@theme`, so `max-w-xl` would collide with the default 36rem. Define a `.container-editorial` utility (or `--max-width-editorial` + `max-w-editorial`) and migrate all 10 call-sites.

### P1-8 · Form container ↔ input radius mismatch
- **Evidence:** `screenshots/audit-2026-12-25/contact-1280.webp` — the outer form card has visibly larger radius than its inputs.
- **Rule violated:** §4.
- **Remediation:** Applies once P1-4 is implemented. Verify after.

### P1-9 · Button loading states unverified on submit flows
- **Evidence:** No visible loading/disabled state captured during audit. Needs an interaction test on `/contact`, `/devenir-membre`, `/inscription-evenement`, `/infolettre`, `/connexion`, `/inscription`, `/mot-de-passe`.
- **Rule violated:** §7 (every delay has a loading state), §5 (interactions work).
- **Remediation:** Inspect each form's submit button. If `react-hook-form`'s `formState.isSubmitting` isn't wired to the button's disabled + label, wire it. Standard copy: label switches to "Envoi en cours…" and spinner shows.

### P1-10 · Services index rows look clickable but aren't
- **Evidence:** `screenshots/audit-2026-12-25/services-1280.webp` — the magazine ToC rows have numbers + large serif titles that read as "click me" affordances but are static text.
- **Rule violated:** §5 (interactions work as expected).
- **Remediation:** Either (a) remove the implicit affordance (slightly lighten number weight, drop hover saffron rule if any) and lean on the "Demander un service" CTA alone, or (b) link each row to `/services#<slug>` anchors with real detail panels. Prefer (b) long-term but (a) is a 10-minute fix.

---

## P2 — documented / deferred

### P2-11 · Hero photo shows a visible "SEUN KUTI" poster behind dancers
- Asset problem, not a code problem. Requires user to supply a replacement documentary portrait. Carries over from 2026-12-22 session log.

### P2-12 · Services numbered list wraps awkwardly at 360
- Mobile-only; numbers stack vertically before titles. Low priority; readable.

### P2-13 · Page-level `generateMetadata` audit not completed
- Every route needs title + description + OG image per §9. Deferred to a focused SEO pass; today's audit covered design standards.

### P2-14 · `/evenements` + `/devenir-membre` screenshots timed out
- Dev-mode first-render compilation exceeded 120s. Retry after a warm cache or during production-build QA. Not evidence of a defect yet.

### P2-15 · Next.js dev indicator ("N" badge) visible in every screenshot
- Development-only artifact, auto-removed in production builds. Not a finding.

---

## Done / already compliant (noted for completeness)

- One heading font (Fraunces), one body font (Inter) with fluid ramp — ✓ §2.
- Palette (ink/paper/ivory/ember/saffron/royal/fog + stale forest/clay) uses only tokens, zero inline hex — ✓ §3 (shrinks to clean 7 once P1-6 lands).
- Only one `shadow-lg` across the entire codebase (`components/site-header.tsx:144`) — very disciplined shadow use, ✓ §4.
- `prefers-reduced-motion` honored globally via `app/globals.css:187-189` and per-component `motion-safe:` gates — ✓ §5.
- `motion-safe` used throughout; no decorative autoplay motion detected — ✓ §5.
- Editorial layouts (hero, services index, identity, engagement grid, donate section, newsletter card) use proper 12-col-equivalent grid with breathing room — ✓ §6.
- French copy is grounded in verified `messages/*.json`; no "build your dreams" filler — ✓ §8.
- Footer carries correct charity registration number, address, phone, email — ✓ §9.

---

## Remediation order

1. **P0-1** (`/faire-un-don` rebuild) — single largest UX win.
2. **P0-3** (footer brand lockup) — 10 minutes, high-visibility fix.
3. **P0-2** (`/blog` empty state) — pick the migration-vs-holding-page path.
4. **P1-6** (palette cleanup) — low-risk, closes "small palette" bar.
5. **P1-5** (typography off-ramp) — three one-line fixes.
6. **P1-4** + **P1-8** (radius standardization) — larger diff, publish rule first.
7. **P1-7** (`max-w-[1200px]` → `.container-editorial`) — mechanical migration.
8. **P1-9** (loading states) — interaction audit, then wire-ups.
9. **P1-10** (services affordance) — pick (a) or (b).
10. **P2** items: documented here; raise in follow-up when assets, schema, or Stripe unblock.

Independent reviewer pass (Phase 8 in the task list) runs after all P0 + P1 remediations ship.
