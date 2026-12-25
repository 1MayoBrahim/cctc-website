# PREMIUM_UI_DESIGN.md

The authoritative design-quality standard for this project. Every UI change must satisfy these rules. Violations must be fixed or explicitly documented in `docs/redesign/PREMIUM_AUDIT.md` with a rationale.

## 1. Spacing rhythm
- Use a strict 4-point (or 8-point) scale for every margin, padding, and gap.
- No arbitrary spacing values. No `mt-[13px]`. If a value is not on the scale, justify it or remove it.
- Rhythm breaks between sections are one of the clearest signals of vibe-coded work.

## 2. Typography
- One heading font (Fraunces), one body font (Inter).
- A single, published type ramp with consistent sizes and line heights, applied without improvisation.
- Headings follow a logical hierarchy. Body is never overly bold or overly light.
- Spacing between text blocks is consistent across the entire site.

## 3. Color
- A small, disciplined palette. The CCTC palette: ink, paper, ember, saffron, forest — abstracted from the Chadian flag.
- No neon. No decorative purple gradients. No color used for novelty.
- Every accent reinforces hierarchy. Contrast meets WCAG 2.2 AA.

## 4. Component language
- Buttons, cards, inputs, modals, navigation share the same border radius, shadow style, padding logic, and alignment patterns.
- Mixed radii or ad-hoc shadows immediately read as vibe-coded. Components must look like one family.

## 5. Interactions and animation
- Subtle, tied to user intent. No layout-distorting hovers. No decorative movement.
- Animation timing feels natural; `prefers-reduced-motion` is respected.
- Every interactive element works: buttons respond, tabs switch, accordions open, carousels slide.

## 6. Layout
- Proper grid. Clean alignment. Nothing drifts.
- Sections have breathing room. Containers have predictable widths.
- No random stacking, no over-centered layouts, nothing visually wobbly.

## 7. Loading and async
- Every interaction that triggers a delay has a loading state.
- Buttons shift into loading indicators. Data-heavy areas use skeletons.
- Content does not appear suddenly with no transition.

## 8. Copy
- Specific and grounded. No "build your dreams" filler.
- Testimonials are real. Footer text is correct and professional.
- Tone is confident, not exaggerated.

## 9. Technical fundamentals
- Every page has a title, meta description, OG image, favicon.
- Social links work. No placeholders. No test text in production.
- Mobile works as well as desktop. Accessibility is mandatory, not aspirational.

## 10. Vibe-coded signals to eliminate
Actively identify and remove:
- Sparkles, random emoji, decorative purple gradients without brand justification.
- Fake testimonials, generic hero lines, filler copy.
- Unintentional shadows, inconsistent spacing, mismatched radii.
- Broken responsiveness, missing loading states, chaotic animations.

## Audit workflow
1. Visual pass — screenshots at 360, 768, 1280 for every public route.
2. Code pass — spacing/typography/component consistency via static review.
3. Interaction pass — every button, form, tab, accordion verified.
4. Findings written to `docs/redesign/PREMIUM_AUDIT.md`, prioritized P0/P1/P2.
5. Independent reviewer confirms remediation against this file.
