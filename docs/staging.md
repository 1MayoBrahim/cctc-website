# Isolated preview checklist

No deployment or database synchronization is part of this checklist. The linked project and its credentials have not been approved as staging.

1. Use a separate access-controlled preview and a separate Supabase project with synthetic records. Keep CCTC_INDEXING=false. The crawler directives do not restrict access. Never reuse production keys or production contact records.
2. Copy .env.staging.example to the ignored .env.staging.local and fill in the four empty settings, or pass preview variables through the process environment. Run npm run staging:check with Node 24. The checker does not contact providers or verify keys. Next.js does not automatically load this custom filename. Supply the same values in the isolated preview environment before building. Confirm both Supabase keys belong to the intended staging project. The checker validates URL and key formats and compares legacy JWT role and project hints. It cannot validate signatures, modern key pairing or provider ownership. Leave mail delivery unconfigured and route Auth mail to a test sink.
3. Review all migrations through 0023 in order. Check that btree_gist is available in the extensions schema for 0020. Check public and private bucket names, existing objects, policy grants, email confirmation, OTP templates, SMTP delivery and staff access against a disposable project. Never run tests/postgres.sql against an existing database. The db:push and db:types scripts reference a linked project.
4. Run npm ci, npm run check, npm run typecheck, npm test and npm run test:e2e. Rebuild with npm run build after testing. The browser suite replaces the local build with one using simulated endpoints. Check /robots.txt, /sitemap.xml and response headers. Keep preview access private.
5. Verify draft, published, archived and conflicting edits at /studio/contenu and /studio/services. Publish a synthetic service and future event. Check simultaneous last-seat bookings, repeated submissions, email consent, keyboard navigation, translated titles and the staff/member split. Review retention, consent notices, support routing and accessibility with CCTC.
6. Keep STRIPE_TEST_MODE=false unless using isolated Stripe test credentials. A checkout test requires a verified account, the exact HTTPS preview origin without a trailing slash, a test secret key and a matching test webhook secret. Use only test cards. The endpoint /api/stripe/webhook expects checkout.session.completed. Confirm a repeated event creates one test payment. Check that other accounts cannot see the payment. Do not issue a tax receipt or copy a test payment into the donation ledger.
7. Authorize hosting, any external test emails and provider configuration separately. No launch until review of the official domain, organizational assets, content, payment and receipt handling, privacy obligations, real integrations, backups and recovery.

## Disposable integration tests

Run from the repository root in PowerShell with Docker running on a private development machine. Reserve ports 58420 through 58429 and 3188. Use a fresh workspace and an unused project ID. Check that the local configuration uses Mailpit with external SMTP disabled. Copy only configuration, templates and migrations so the linked project stays separate.

```powershell
$dir = 'scratchpad/auth-review/supabase'
New-Item -ItemType Directory -Path $dir -ErrorAction Stop | Out-Null
Copy-Item supabase/migrations,supabase/templates -Destination $dir -Recurse
node -e "const fs=require('fs');fs.writeFileSync('scratchpad/auth-review/supabase/config.jsonc',fs.readFileSync('supabase/config.jsonc','utf8').replace('cctc','cctc-auth-review').replaceAll('5432','5842'))"
$cli = 'node_modules/.bin/supabase.cmd'
& $cli --workdir scratchpad/auth-review start -x studio,postgres-meta,edge-runtime,realtime,vector,logflare,imgproxy
if ($LASTEXITCODE -ne 0) { throw 'Local stack failed to start' }
$env:CCTC_LOCAL_ANON_KEY = ((& $cli --workdir scratchpad/auth-review status -o env | Select-String '^ANON_KEY=').Line -split '"')[1]
$env:CCTC_LOCAL_SERVICE_KEY = ((& $cli --workdir scratchpad/auth-review status -o env | Select-String '^SERVICE_ROLE_KEY=').Line -split '"')[1]
node_modules/.bin/playwright.cmd test -c integration/playwright.config.ts
```

The member test reads confirmation and recovery codes from local Mailpit, submits a synthetic application and checks invalid codes, password replacement, session persistence and sign-out. The Studio test uses the local service key to create synthetic accounts and inspect the approval audit record. It exercises permissions with separate user sessions. Start with an empty stack so all applications fit on the first review page.

The booking tests use the service key to publish synthetic records and count stored submissions. Two authenticated members compete for one event seat. The test checks consent, retries, concurrent service submissions, account visibility and privacy. The volunteer test uses member and staff sessions to check approval, adjacent and overlapping shifts, attendance limits and private hour totals.

Leave Storage enabled. The test server uses the disposable service key to upload a synthetic PNG and serve the converted WebP from the private bucket. The media test checks EXIF removal, staff restrictions, guest access during publication and withdrawal. The Studio test checks that only the notification recipient can read the approval notice or change its read timestamp.

For local integration tests only, Playwright supplies fictional Stripe test keys and loads integration/stripe-local.cjs into the Next server. It intercepts checkout creation locally. The test inspects the redirect without following it, sends locally signed webhooks and verifies payment privacy, duplicate delivery, separate totals and an unchanged pending membership. Do not load this helper on a hosted preview. A separate Stripe sandbox run is still needed to verify actual card checkout and provider delivery.

Keep CLI output private. After testing, confirm the copied project ID is cctc-auth-review before discarding its synthetic records. Rebuild to restore normal local settings.

```powershell
node_modules/.bin/supabase.cmd --workdir scratchpad/auth-review stop --no-backup
Remove-Item Env:CCTC_LOCAL_ANON_KEY
Remove-Item Env:CCTC_LOCAL_SERVICE_KEY
npm.cmd run build
```

## Form protection

The app counts validated attempts in five-minute windows. Each action has a separate counter keyed by normalized email, or by verified user ID for checkout. Initial thresholds are three for contact, newsletter signup, account signup and password reset requests, six for each code verification flow, twenty for sign-in and ten for checkout. Existing database and Auth limits still apply. Contact and newsletter forms reject a filled hidden website field. Newsletter confirmation, unsubscribe and Stripe webhook delivery remain independent of these counters.

Local counters reset on restart and apply to one server instance. They expire after five minutes and refuse new keys at 10,000 active entries. For multiple instances, provision a dedicated preview Redis database after provider approval. Set CCTC_SHARED_LIMITS=true, UPSTASH_REDIS_REST_URL to its HTTPS origin without a trailing slash and UPSTASH_REDIS_REST_TOKEN to its write token. Set CCTC_LIMIT_SECRET to a separate random secret of at least 32 characters shared across instances. Keep these values server-side. The [Upstash REST API](https://upstash.com/docs/redis/features/restapi) receives a keyed digest, a counter command and expiry. Counts expire after 300 seconds. Never copy production values into tests.

Missing or invalid shared settings can prevent startup. A provider failure leaves the per-instance counter in effect. Verify cross-instance limits with synthetic addresses and check expiry, failure handling and alerting on the isolated host. Monitor unexpected lockouts and tune limits before launch. Add hosting-level controls for traffic spread across addresses and verify Supabase Auth limits separately. The offline staging checker does not validate Redis or provider connectivity.

## Blog categories and images

Apply 0023 before using the updated blog queries or importing the bilingual package. It adds a featured image reference to Studio media, preserves the legacy media column and seeds five categories without overwriting existing slugs. Verify the names of any pre-existing categories. Staff editors can select published images. Administrators control uploads, changes and withdrawal.

In Studio, create a news draft, choose the article language and category, and pick a published image with both alternative texts. Verify the article in its locale, filter by its category and check an unrelated category. After withdrawal, verify the image URL is inaccessible to guests and staff. The article and list should show artwork instead. The first article on a page is the newest in the current selection.

## Media library

Use the preview origin for NEXT_PUBLIC_SITE_URL. Apply 0016 after 0015 in the disposable environment. Confirm the server-only service key can access the private studio-media bucket. Verify host request limits support 5 MiB plus multipart overhead. Test with a synthetic image and confirm the original filename and location metadata are absent. Check private visibility as a guest and staff member, publish, select the image in each language, then withdraw it and check both public pages again. Review access logs and orphaned objects after failed writes. Withdrawal cannot recall downloaded copies. Keep the existing logo and homepage photo independent of the media workflow.

## Usability and access checks

Use two synthetic members, one staff account and one administrator. Verify that switching language on sign-in preserves the selected event or service. Test mobile menus using touch, Tab and Escape. Verify notification read status after a reload, reassignment of a shift and reminders on both sides of the 24-hour boundary. Sign in as the second member to confirm the first member's notifications, registrations and hours stay private. Check that only administrators can see donation totals, recent activity and homepage controls.

The local Playwright review uses loopback fixtures. The responsive review exercises 25 paths in both French and English at widths of 320, 390, 768 and 1280 pixels. Setting CCTC_CAPTURE=1 during npm run test:e2e saves full-page review screenshots under ignored scratchpad/review. These contain synthetic identities. Do not use this capture mode with real member records. Before launch repeat keyboard and screen-reader checks on physical devices and review performance on the actual preview host.
