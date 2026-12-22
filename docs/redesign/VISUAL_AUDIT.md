# Visual Audit — CCTC vs ODTC

Based on live screenshots captured 2026-12-22. Full-page capture of ODTC failed due to page height; viewport capture used for the above-the-fold comparison.

Screenshots in `screenshots/`.

## Current CCTC — honest read

**Strengths**
- Editorial typography: Fraunces display + Inter body. Serif gives institutional weight.
- Authentic documentary photography in the hero (community members in Chadian dress at what appears to be a festival). This is a real asset — most nonprofits would kill for it.
- Tricolor sliver motif (navy / saffron / ember) as a recurring brand signature. Appears above the hero, inside the membership block, at the top of the footer.
- Restrained color palette: navy ink + paper cream dominant, saffron + ember as accents.
- Partners/sponsors block is actually well composed (eyebrow + Fraunces headline + 3-col tiled cards with a saffron corner tick).
- Footer is well-designed (contact column, nav grid, charity-number line, Chad-identity pill badge).

**Weaknesses that make it feel "not stunning"**
1. **Hero is contained, not cinematic.** The photo sits inside a styled frame (quarter-circle clip + saffron star medallion overlay). ODTC commits to a full-bleed photo with a scrim and overlaid headline. ODTC feels like a magazine cover; CCTC feels like a brochure page.
2. **Every section follows the same rhythm.** Eyebrow + Fraunces headline + supporting content. By the fourth repetition (Services → Rejoignez → Partners → Footer) the reader has seen this exact composition four times. There's no surprise, no section that breaks pattern.
3. **Icons in the Services section make it look like a government portal.** 10 identical rows with pale saffron lucide icons, service name, arrow. This is the Services Canada aesthetic. For a "community that transforms lives" it's too administrative.
4. **Zero narrative.** There's no story, no "why we exist," no project previews, no beneficiary stories, no upcoming events on the homepage, no impact numbers, no editorial moment. A visitor arriving cold learns what CCTC *does* but not what CCTC *is about*.
5. **Partners/sponsors are flat tiles.** Even with the saffron tick, it's five identical pale cards. No visual differentiation between tier-1 partners (cities, Centraide) and sponsors (government funders).
6. **No photography beyond the hero.** The services, membership, partners, and footer sections are all type-on-background. The one photographic asset carries the whole page.
7. **Color commitment is weak.** Saffron appears as a 0.5px rule and in small eyebrow text. Ember appears only on one CTA. The page is 95% navy + cream. The flag-inspired triad is implied, not asserted.
8. **Headline is a long run-on.** "Pour une intégration réussie et une communauté épanouie" — 46 characters, five words that each need to land. ODTC's headline is the organization's own name, which is weak copy but *visually* reads as one strong statement.

## ODTC — what it does well

1. **Full-bleed cinematic hero.** Montreal skyline photo, darkened with a scrim, massive white sans-serif headline overlaid. The visitor's first impression is scale, place, confidence.
2. **Confident color blocking.** Deep navy header + saffron-yellow pill CTAs. No apology — yellow is a surface color, not a sliver.
3. **Oversized headline.** Sans-serif, aggressively weighted, with the (ODTC) acronym and "du Canada" in saffron as emphasis. Visually reads as poster, not paragraph.
4. **Institutional crest.** The ODTC seal — Chadian silhouette on maple leaf inside a gold wreath — gives the brand a national-institution feel. It reads like a government or diplomatic emblem. CCTC's logo is small and tasteful but doesn't carry that weight.
5. **Pill CTAs with saturation.** Bright saffron pills, uppercase or title-case, with a diagonal arrow. Feels decisive.
6. **Language diversity statement.** FR + EN + AR toggles. Signals "serving a real diaspora" rather than "polished for institutional reviewers only."

## ODTC — what it does poorly (so we don't copy it)

1. The crest is a dated church-society aesthetic. Great for authority, bad for modernity. Pentagram or a 2026 Awwwards site would never center a logo like that.
2. The hero is a single stock-style skyline photo, not documentary. CCTC's hero photo is literally better content; it just needs scale.
3. The cookie banner fires on first load and blocks half the hero. UX fail.
4. Below the hero (based on structure), ODTC follows the standard "about + services + members + news" nonprofit template. It's a competent regional site, not an Awwwards site.
5. Arabic right-to-left is in the toggle but the layout doesn't adapt beyond text-direction swaps — a real multilingual institutional site would do more.
6. "Adhérer" (yellow pill) is in the header AND "Devenir membre" (yellow pill) is in the hero — redundant CTA rhythm.

## Gap between where we are and the target

The target is not ODTC. The target is: *this site should feel like it was designed by Pentagram for the Mastercard Foundation or Charity:Water, and engineered to the standard of Instrument or Active Theory.* Measured against that:

- **Typography system:** CCTC has one serif + one sans. Target systems have a full editorial hierarchy — a display cut for posters, a text serif for long reads, a wide sans for labels, a mono for metadata. Fonts are tuned per surface.
- **Grid:** CCTC uses a single `max-w-xl` (1200px) container and symmetrical splits. Target sites use asymmetric grids, offset columns, intentional negative space, and frequent full-bleed breakouts.
- **Motion:** CCTC has subtle hover translations and one Ken Burns scale. Target sites have editorial text reveals, cursor-tracking image masks, section-anchored scroll choreography — always purposeful, never gratuitous.
- **Photography:** CCTC has one great photo and nothing else. Target sites have 15–30 photos across a homepage, treated with consistent grading, varied crops, intentional dialogue with typography.
- **Narrative:** CCTC communicates *what*; target sites communicate *who, why, when, where next*. There's a journey from "who are these people" to "how do I get involved."

## Priorities for the redesign

In order of impact:

1. **Cinematic hero.** Full-bleed photo, oversized editorial headline, confident scrim, two CTAs (primary + urgent "need help" link). The existing hero photo is strong — give it the stage.
2. **Narrative arc on the homepage.** Hero → service pathways (not a flat list) → identity/story → impact (only if verifiable) → featured programs → events → news → get involved → donate → partners → footer.
3. **Typography hierarchy expansion.** Add a display cut (wider, more editorial) + optionally a wide sans for labels. Keep Fraunces for long-form editorial.
4. **Color commitment.** Pick two sections to be *saffron or ember surfaces*, not accents. Make the flag triad unmissable.
5. **Per-section art direction.** Each section should feel intentional. Break the rhythm.
6. **Studio-managed story/project/impact content.** Build the data model in Supabase so the user can publish real projects, stories, and impact numbers without code changes.
7. **Studio-owned event + news surfacing on homepage.** Currently the homepage has placeholder suspense slots; wire them to real queries and empty-state them elegantly.

## Scoring (0-10)

Using the brief's §23 rubric. Current CCTC homepage score as implemented today:

| Criterion | Score | Why |
|---|---|---|
| First impression | 5 | Clean but contained; no "wow." |
| Visual identity | 6 | Tricolor motif is good; palette is underused. |
| Typography | 6 | Fraunces + Inter is tasteful but limited. |
| Photography & art direction | 5 | One great photo, nothing else. |
| Layout & composition | 4 | Monotonous rhythm; symmetrical splits repeat. |
| Navigation & usability | 7 | Clear, keyboard-usable, bilingual toggle works. |
| Mobile | not tested this pass | will capture in Phase 8 |
| Motion & interaction | 4 | Minimal — some hover translates. |
| Accessibility & performance | 7 | Semantic, next-intl, server-rendered. Formal audit pending. |
| Originality & credibility | 5 | Reads as "nice nonprofit template" not "designed by X." |
| **Total** | **~55/90** (mobile deferred) | Target per brief: ≥90/100. Clear gap. |
