# Creative Direction — Three Concepts, One Choice

The brief (§6) asks for three genuinely different creative directions explored, scored, and one selected (or justified combination). This file does that.

## The three concepts

### Concept A — Roots & Tomorrow (warm editorial)

A warm, editorial, culturally authentic direction that leans into Chadian heritage: deep forest green + warm ivory + golden accents + terracotta, documentary photography, organic motifs. Fraunces for serif display, Inter for body.

**Visual mood:** *Hiut Denim, Charity:Water*, Pentagram's work for African cultural institutions.

**What it feels like:** sunlit, hand-made, intimate. A community zine printed on fine paper.

**Risk:** reads as boutique rather than institutional. A funder or city partner might not perceive it as "serious enough." Also, deep forest green is a palette pivot away from the Chadian flag triad we've been building — we'd be abandoning the saffron/ember/navy identity.

### Concept B — A Community Without Limits (bold institutional)

A bold, contemporary institutional direction with architectural compositions and confident typography: navy + saffron + ember held at full saturation, oversized sans-serif display with editorial serif for long reads, asymmetrical grids, high-contrast documentary photography, geometric visual language built from the Chadian flag bands.

**Visual mood:** *Pentagram for Mastercard Foundation, Instrument's work for NY Times Opinion, Charity:Water's 2023 redesign.*

**What it feels like:** national-institution confidence with contemporary editorial polish. Reads as poster + magazine. Institutional partners trust it; members feel represented; newcomers find pathways fast.

**Risk:** if the implementation is timid, this becomes "slightly bolder than today" and we've done nothing. The entire point is commitment — full-bleed hero, saturated surface colors, editorial scale, intentional asymmetry.

### Concept C — Human Connections (minimal museum editorial)

A refined, minimalist, emotionally engaging direction: museum-quality editorial layouts, warm monochromatic foundations (ivory on ivory, with one accent), elegant serif typography, full-bleed photography, sophisticated whitespace, subtle cinematic motion.

**Visual mood:** *Apollo Magazine, the Barbican, Fondation Louis Vuitton's microsites.*

**What it feels like:** hushed, considered, art-gallery. A place where every word is weighed.

**Risk:** reads as European art institution, not Chadian-Canadian community organization. The CCTC's constituents include newcomers, seniors, people with limited digital literacy — this concept privileges connoisseurship over accessibility. Also loses the Chadian flag triad entirely.

## Scoring

Using the brief's §6 rubric (10 criteria × 10 points = /100). Scores are honest editorial judgements, not validation.

| Criterion | A — Roots | B — Without Limits | C — Human Connections |
|---|---|---|---|
| Originality | 7 | 8 | 7 |
| Visual impact | 7 | 9 | 7 |
| Institutional credibility | 6 | 9 | 7 |
| Cultural authenticity | 9 | 8 | 5 |
| Accessibility (readable, clear pathways) | 7 | 8 | 6 |
| Mobile experience | 7 | 8 | 7 |
| Maintainability (within existing stack) | 7 | 9 | 6 (needs fragile photography) |
| Emotional connection | 8 | 8 | 8 |
| Donation conversion potential | 6 | 9 | 7 |
| Service discovery usability | 6 | 9 | 5 |
| **Total** | **70/100** | **85/100** | **65/100** |

## Selected direction

**Concept B — A Community Without Limits**, adapted. Rationale:

- Highest score across the brief's own rubric.
- It's the only direction that *keeps and amplifies* what the user has already invested in — the Chadian flag triad (navy/saffron/ember), the tricolor motif, the serif-display/sans-body typography. We're not throwing away six commits of work; we're giving it the scale and commitment it was missing.
- It's the direction that most directly answers the user's stated grievance ("the current site isn't stunning"): the fix is not a palette swap, it's *commitment* — full-bleed photography, saturated surface color, oversized editorial typography, asymmetric compositions.
- It credibly surpasses ODTC: we match ODTC's scale ambition but trade the dated crest-logo aesthetic for contemporary editorial discipline (Pentagram + Instrument lineage).
- It preserves the cultural authenticity of A without sacrificing institutional credibility — the Chadian flag *is* the visual language, elevated.

### What "adapted" means

Not a pure B. Specifically:
- **Palette expansion** (from A): add a warm ivory and a deep forest green as *tertiary* surfaces — used sparingly for long-form editorial sections (mission, history, individual stories) to break the navy/saffron rhythm. Prevents B from becoming "navy everywhere."
- **Documentary photography discipline** (from A): warm color grading, intimate human subjects, no stock skylines. CCTC's existing hero photo is the reference treatment.
- **Museum-quality whitespace** (from C): in the long-form editorial sections only (mission, history, individual service pages). Elsewhere, B's confident density applies.

## Design principles (derived from the selection)

1. **Scale is a statement.** Hero headlines are poster-scale. Section headlines are magazine-scale. Body text is comfortably legible. Nothing is "medium."
2. **Color is a surface, not a sliver.** Saffron and ember appear as full-section backgrounds in at least two places on the homepage. The flag triad is unmissable.
3. **Photography is cinematic.** Full-bleed where appropriate. Intentional crops. Warm documentary grading. One strong photo per section, not a thumbnail gallery.
4. **Composition is asymmetric.** Break out of symmetric 1-col and 2-col splits. Use offset grids, hanging indents, intentional negative space.
5. **Rhythm varies by section.** Each section has its own composition language. The homepage reads like a magazine issue, not a template repeated 10 times.
6. **Motion is editorial.** Text reveals on scroll (reduced-motion respected). Image parallax where it earns the budget. No scroll hijacking, no gratuitous WebGL.
7. **Content preservation.** Every creative move must be compatible with the existing Supabase CMS. Studio editors must be able to update content without touching code. No baking content into components.
8. **Dignity and specificity.** No stock imagery. No invented statistics. No generic "diverse smiling faces" photography. If we don't have verified content, we show an elegant empty state, not a lie.

## Reference anchors (for implementation)

For specific design decisions, we'll look at:

- **Pentagram — Mastercard Foundation** (mastercardfdn.org): institutional confidence, editorial pacing, mission-first storytelling.
- **Charity:Water** (charitywater.org): hero cinematics, impact storytelling, donation conversion.
- **Instrument — various** (instrument.com/work): editorial typography systems, asymmetric grids.
- **Design Systems Gallery references**: Maison Margiela, Aesop, Glossier for restraint and typography-as-identity.
- **Our own existing assets**: the hero photo, the Chad flag identity badge, the tricolor rule — these are the DNA to carry forward, not replace.

## Next: Phase 3 — Design Foundation

Implementation starts with the tokens (color, type, space, motion) in `app/globals.css`, then layout primitives, then rebuilds the homepage section-by-section starting with the hero. Each step is committed and screenshot-reviewed before the next.
