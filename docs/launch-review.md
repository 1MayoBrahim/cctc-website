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

Migration 0005 limits contact and newsletter requests. The application also counts attempts per action and identifier. Verify [shared limits](staging.md#form-protection) across preview instances and configure hosting-level traffic controls. The checked-in CI workflow runs isolated SQL and browser tests. Include the full disposable Supabase suite in release verification. Prior local runs covered authentication, membership, booking races, scheduling, media withdrawal, notification isolation and simulated payments. Production configuration, dependency vulnerability status and legal compliance remain unverified.

## Content and accessibility

The [published CCTC history](https://cctc-td.ca/notre-histoire/) informed both history pages. No founding date has been assumed. The confirmed [visitor location](https://cctc-td.ca/contact-us/) is 6360 Rue Jean-Talon Est, Suite 227, Montréal. Laval is the registered address in the original project notes. Keep the existing photograph and board contact until replacements are approved. Keep the current logo. Confirm publication rights and credit for the temporary performance photo or replace it before launch. See [asset notes](brand-assets.md). Verify the real newsletter confirmation and unsubscribe flow with a controlled mailbox.

All 60 Chromium tests passed. Automated accessibility checks include 17 public paths in each language at 360, 768 and 1280 px. Complete keyboard-only, zoom, VoiceOver and TalkBack checks on physical devices. Prioritize booking errors, live status messages, sign-in, language switching and Studio navigation.

## Search and performance

The sitemap check requires at least 32 same-origin entries and excludes selected private paths. app/sitemap.ts stops reading a collection on database error, so a successful response can omit published records. Compare all published slugs against the hosted sitemap. Confirm article and event structured data and social previews. Keep preview indexing disabled. Verify production robots directives separately before opening indexing.

### Legacy redirect inventory

The original audit found ten patterns ending at a 404. The local redirect inventory now checks each rule and follows one sample slug per dynamic pattern. These temporary routes keep previous links usable while CCTC confirms the original URL inventory.

| Incoming URL | Temporary destination |
| --- | --- |
| /our-team, /team/:slug | Organization overview pending an approved team page |
| /donations/:slug | Donation page pending individual campaign mappings |
| /donation-history-2 | Account page pending a dedicated donation history |
| /soutien-aux-familles | Family section of the services directory |
| /programmes-educatifs | Youth and education section |
| /initiatives-sociales-et-culturelles | Culture section |
| /accompagnement-a-lintegration-culturelle | Arrival section |
| /amelioration-des-conditions-de-vie | Wellness section |

The old /notre-histoire and /faqs links now lead directly to the history and FAQ pages. The English about, contact and volunteer shortcuts now open English pages. Confirm the final disposition of demo event, team and project links before launch. Check actual campaign and post URLs against an approved export before making fallback redirects permanent.

### Performance and repeatability

Both / and /en decreased from **175,446 to 149,690 gzip bytes** of unique external scripts in the local fixture build. This leaves 310 bytes below the original budget. The estimate includes script tags for legacy browsers and excludes inline data and later navigation. Translation lookup, footer rendering and header icons now run on the server. The logo and performance artwork are unchanged. Check actual network transfer and rendering on the hosted preview.

Run npm run test:e2e to repeat the review. The launch checks in tests/launch.ts share the synthetic backend in tests/auth.spec.ts. Header and sitemap assertions fail the suite on regression. The suite also fails if a sampled redirect ends in an error, a service fragment is missing, a homepage image fails to load or either homepage reaches 150,000 gzip bytes of external scripts. Restore the normal build with npm run build afterward.

On a protected preview, measure mobile Lighthouse performance, accessibility, best practices and SEO against the original targets of 90, 98, 100 and 100. Account for intentional preview noindex when interpreting SEO. Check 4G LCP below 2 seconds and CLS below 0.05. Record device, network, page, locale and median of three cold runs.
