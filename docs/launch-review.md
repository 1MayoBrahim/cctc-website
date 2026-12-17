# CCTC launch review | 17 December 2026

**Hold public launch.** Continue on an access-controlled preview once isolated hosting and database settings are available. This review used the local production build with synthetic data. No production systems were tested or changed.

## Release gates

| Priority | Owner | Required evidence |
| --- | --- | --- |
| Before hosted testing | Hosting lead | Follow [staging setup](staging.md). Supply the private preview origin and dedicated Supabase URL and keys. Verify access restrictions, disabled indexing and disabled payments. Run the staging check, then validate actual Auth, mail sink, Storage and migrations. |
| Before collecting personal data | CCTC and operations | Approve bilingual privacy wording and identify who handles requests. Record retention periods, deletion and correction procedures, consent evidence, provider locations and incident contacts. Test one synthetic access and deletion request through completion. |
| Before public traffic | Engineering | Verify deployment secrets stay server-side, review dependency advisories, confirm abuse controls for sign-in, email, contact and checkout, and run a backup restore and rollback drill. Confirm logs omit tokens, contact messages and sensitive records. |
| Before indexing | Editorial and engineering | Verify contact details, services, mission, history, governance and translations. Reconcile legacy URLs, six original articles, campaign links and sitemap entries against an approved export. Check the official origin, canonical URLs and both languages on the host. |
| Before accepting payments | Finance and engineering | Keep payments disabled until a separate Stripe sandbox confirms card checkout, cancellation, webhook delivery and reconciliation. Approve fees, refunds and receipts separately. Membership is currently reviewed without a fee. |

## Security and privacy evidence

The preview checks cover robots.txt, noindex, frame restrictions, MIME sniffing protection, and anonymous redirects with no-store for /compte and /en/studio. These checks do not establish private hosting. The CSP in next.config.ts restricts frames, forms, objects and base URLs. Script sources are unrestricted by this policy. Test a stricter policy in report-only mode before enforcing it.

Migration 0005 limits contact and newsletter requests. Verify the planned shared rate limits at the hosting layer. The checked-in CI workflow runs isolated SQL and browser tests. Include the full disposable Supabase suite in release verification. Prior local runs covered authentication, membership, booking races, scheduling, media withdrawal, notification isolation and simulated payments. Production configuration, dependency vulnerability status and legal compliance remain unverified.

## Content and accessibility

The board page directs readers to request the current list. Confirm whether to publish authorized names and roles. Keep the current logo. Confirm publication rights and credit for the temporary performance photo or replace it before launch. See [asset notes](brand-assets.md). Verify the real newsletter confirmation and unsubscribe flow with a controlled mailbox.

The existing 54 Chromium tests passed. Automated accessibility checks include 15 public paths in each language at 360, 768 and 1280 px. Complete keyboard-only, zoom, VoiceOver and TalkBack checks on physical devices. Prioritize booking errors, live status messages, sign-in, language switching and Studio navigation.

## Search and performance

The sitemap check requires at least 28 same-origin entries and excludes selected private paths. app/sitemap.ts stops reading a collection on database error, so a successful response can omit published records. Compare all published slugs against the hosted sitemap. Confirm article and event structured data and social previews. Keep preview indexing disabled. Verify production robots directives separately before opening indexing.

### Legacy redirect inventory

Ten patterns ended at a 404 in local checks. Each dynamic pattern used a single sample slug. Check the real URL export before changing permanent redirects.

| Incoming URL | Action |
| --- | --- |
| /our-team, /notre-histoire, /faqs | Publish approved team, history and FAQ destinations or choose relevant existing pages. |
| /donations/:slug | Map real campaigns individually and agree on a fallback for retired campaigns. |
| /team/:slug | The old plan marks demo profiles for retirement. Confirm which records are demos before returning 410. |
| /soutien-aux-familles, /programmes-educatifs, /initiatives-sociales-et-culturelles, /accompagnement-a-lintegration-culturelle, /amelioration-des-conditions-de-vie | The services directory exists but these five detail pages do not. Map each to an approved service page or a matching directory section. |

Also review English source URLs such as /about-us, /contact-us and /become-a-volunteer, which currently redirect to French. Test /donation-history-2 as a signed-in user. Anonymous requests reach sign-in and cannot verify /compte/dons. Check retired demo event and project routes separately. Reaching the homepage does not establish a relevant redirect.

### Performance and repeatability

Both / and /en measured **175,446 bytes** each for unique external script tags on initial load, about 17% above the 150,000-byte budget. This is a local gzip estimate using the fixture build. It excludes inline data and later navigation. Profile shared client components and defer nonessential interactions, then measure again. The 307 kB source logo is not a measure of transferred image size. Keep the logo and verify the actual optimized response.

Run npm run test:e2e to repeat the review. The launch checks in tests/launch.ts share the synthetic backend in tests/auth.spec.ts. Header and sitemap assertions fail the suite on regression. The legacy and script-size inventory prints findings for review, so a passing suite can still have unresolved launch issues. Restore the normal build with npm run build afterward.

On a protected preview, measure mobile Lighthouse performance, accessibility, best practices and SEO against the original targets of 90, 98, 100 and 100. Account for intentional preview noindex when interpreting SEO. Check 4G LCP below 2 seconds and CLS below 0.05. Record device, network, page, locale and median of three cold runs.
