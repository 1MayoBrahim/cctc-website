# Design System — Phase 3 Foundation

Tokens live in `app/globals.css` under `@theme`. Tailwind v4 generates utilities from them automatically. This doc explains intent and usage rules so nothing is used wrong downstream.

## Color system

The palette is the Chadian flag at full saturation, amplified for conviction (rather than desaturated for restraint, as in the pre-redesign). It's organized into surface families and semantic uses.

### Ink (navy) — primary dark surfaces + text on light

| Token | Hex | Usage |
|---|---|---|
| `ink-950` | #0b1830 | Hero scrims, dark sections, navigation headers |
| `ink-900` | #101418 | Body text on light surfaces |
| `ink-800` | #141d35 | Dark section backgrounds |
| `ink-700` | #1f2a44 | Dividers on dark, hover surfaces |

### Paper (warm neutral) — primary light surfaces

| Token | Hex | Usage |
|---|---|---|
| `paper-50` | #fbf8f1 | Text on dark surfaces, inverse CTAs |
| `paper-100` | #f6f1e8 | Default page background |
| `paper-200` | #ebe4d4 | Subtle borders, hover states on paper |
| `paper-300` | #ddd3bc | Stronger dividers on paper |

### Ivory — alternate warm surface

| Token | Hex | Usage |
|---|---|---|
| `ivory-50` | #fdfbf5 | Cleaner alternate surface (donation, forms) |
| `ivory-100` | #f8f4e9 | Cards on paper background |

### Ember (red) — primary accent + CTA

| Token | Hex | Usage |
|---|---|---|
| `ember-500` | #d94d3e | Hover state on ember-600 |
| `ember-600` | #c94436 | Primary CTA, accent text on paper |
| `ember-700` | #a9372c | Eyebrows on paper, active states |
| `ember-800` | #7f291f | Press state |

**New rule for Phase 3:** ember may now appear as a full-section surface (not only as accent). Two sections on the homepage should use ember as background.

### Saffron (yellow) — secondary accent + occasional surface

| Token | Hex | Usage |
|---|---|---|
| `saffron-300` | #f0cd6f | Highlights, hover on saffron-500 |
| `saffron-500` | #e6b23b | Eyebrow rules, badges, decorative bars |
| `saffron-600` | #c7962a | Icons on paper backgrounds |
| `saffron-700` | #9c7320 | **AA-safe text color on paper backgrounds** |

**New rule for Phase 3:** saffron may be used as a full-section surface for highlight moments (e.g., "donate" or "newsletter"). Contrast rule: text on `saffron-500` must be `ink-950` or darker.

### Forest (green) — long-form editorial surface

| Token | Hex | Usage |
|---|---|---|
| `forest-700` | #153d35 | Mission, history, individual service page backgrounds |
| `forest-900` | #0d2823 | Dividers within forest sections |

Used sparingly — only on sections that feel editorial/museum (prose, long stories). Not on the homepage hero.

### Fog (cool neutrals)

| Token | Hex | Usage |
|---|---|---|
| `fog-500` | #7889a4 | Decorative only — fails WCAG for body text |
| `fog-700` | #4a5a76 | Muted text on paper, captions |

## Typography

Two families only. No third family added — Fraunces has wide/soft axes that cover both poster and editorial roles.

- **Fraunces** (variable serif) — display, headlines, editorial text.
- **Inter** (variable sans) — UI, navigation, body in dense interfaces, form fields.

### Scale (fluid)

Defined as CSS custom properties, used directly in styles or via inline `style={{ fontSize: "var(--text-display-lg)" }}`.

| Token | Range (min → max) | Use |
|---|---|---|
| `--text-eyebrow` | 0.72 → 0.82rem | All-caps labels above headlines |
| `--text-caption` | 0.82 → 0.9rem | Captions, metadata, legal footer |
| `--text-body` | 1 → 1.08rem | Default paragraph |
| `--text-body-lg` | 1.1 → 1.25rem | Long-form articles, prose |
| `--text-lede` | 1.18 → 1.5rem | Hero subhead, section lede |
| `--text-display-xs` | 1.75 → 2.5rem | Small section titles |
| `--text-display-sm` | 2.25 → 3.5rem | Standard section titles |
| `--text-display-md` | 3 → 5rem | Prominent section titles |
| `--text-display-lg` | 3.75 → 7rem | Secondary hero headlines |
| `--text-display-xl` | 4.5 → 10rem | Hero poster headline |

### Rules

- Headlines (`h1`-`h4`) use `font-display` (Fraunces), `font-weight: 500`, `letter-spacing: -0.035em`, `line-height: 1.1` — all set globally in `@layer base`.
- Eyebrows: `font-body` (Inter), `font-weight: 600`, `tracking-[0.12em]`, `uppercase`, usually `text-ember-700` on paper or `text-saffron-500` on ink.
- Body: `font-body` (Inter), `line-height: 1.6`.

## Space

### Section rhythm

| Token | Min → Max | Use |
|---|---|---|
| `--space-section-sm` | 3.5 → 5.5rem vertical padding | Compact sections (CTA strips) |
| `--space-section-md` | 5 → 8rem | Default section |
| `--space-section-lg` | 7 → 11rem | Marquee sections (hero, impact, donate) |

### Containers

- `max-w-xl` in this project = **1200px** (overridden via `--container-xl`).
- `--container-prose: 68ch` — for long-form editorial reading width.
- Full-bleed sections break out of `mx-auto max-w-xl` using `w-full`.

## Motion

Timing scale:

| Token | Value | Use |
|---|---|---|
| `--duration-fast` | 160ms | Micro-interactions (button hover) |
| `--duration-base` | 320ms | Standard transitions (link color) |
| `--duration-slow` | 560ms | Hover scale, image reveals |
| `--duration-reveal` | 820ms | Scroll reveals, scrim fades |

Easing:

| Token | Curve | Use |
|---|---|---|
| `--ease-brand` | `cubic-bezier(0.22, 1, 0.36, 1)` | Default — expressive-out |
| `--ease-emphasis` | `cubic-bezier(0.19, 1, 0.22, 1)` | Marquee reveals, hero intro |

**Rule:** all animations must respect `@media (prefers-reduced-motion: reduce)` — the global CSS already caps them at 0.01ms when the user opts out.

## Radii

| Token | Value | Use |
|---|---|---|
| `--radius-xs` | 0.25rem | Inline tags |
| `--radius-sm` | 0.375rem | Input fields |
| `--radius-md` | 0.5rem | Buttons, cards (default) |
| `--radius-lg` | 0.75rem | Media frames |
| `--radius-xl` | 1rem | Large cards |
| `--radius-2xl` | 1.5rem | Pill CTAs, hero cards |

**New rule for Phase 3:** we're moving away from "every card is rounded." Full-bleed photos are now unframed (no radius). Decorative frames (quarter-circle clips, star medallions) are removed. Shapes carry meaning: rounded = interactive (buttons, pills); rectangular = content (photos, cards).

## Assets

- `/brand/cctc.png` — official logo, not to be altered.
- `/brand/flag-chad.webp` — Chadian flag, 960×640 lossless webp, used in the footer identity pill.
- `/brand/performance.jpg` — current hero photo (community members in Chadian dress at a festival).
- `/fonts/fraunces.woff2`, `/fonts/inter.woff2` — variable fonts, self-hosted.

## What's intentionally not here

- No dark mode. The design is single-mode (light paper default, with dark sections). Adding a dark mode would halve the editorial palette's expressiveness. If a need arises later, a separate pass.
- No icon system beyond lucide-react (already in use). We don't need a custom icon library.
- No animation library (motion/GSAP). CSS transitions + `@keyframes` cover what the design calls for. Revisit if a specific need justifies the dependency.
