# CCTC archive review

## Six French articles recovered

Each [RSS entry](https://cctc-td.ca/feed/) matched a [post sitemap](https://cctc-td.ca/post-sitemap.xml) URL, a paragraph on the article page and its publication timestamp. Each source had one short French paragraph. Several suggest longer stories, but no interviews, quotes or extra paragraphs were added. Original publication dates are UTC and are retained in the JSON record. The SQL leaves publication dates unset so the drafts remain private.

| Date | Original | Editorial check |
| --- | --- | --- |
| 2023-09-14 | [Comment le CCTC aide les nouveaux arrivants à s’intégrer ?](https://cctc-td.ca/comment-le-cctc-aide-les-nouveaux-arrivants-a-sintegrer/) | Check current settlement services. |
| 2023-06-11 | [Réussir son intégration au Canada : Le parcours inspirant de Amina](https://cctc-td.ca/reussir-son-integration-au-canada-le-parcours-inspirant-de-amina/) | Confirm consent and the timeline before reusing a personal story. |
| 2023-06-03 | [Festival Culturel Tchadien : Une célébration de nos racines et de notre diversité](https://cctc-td.ca/festival-culturel-tchadien-une-celebration-de-nos-racines-et-de-notre-diversite/) | Check the year. This retrospective contains no verified event date. |
| 2023-06-03 | [Soutien scolaire : Comment le CCTC accompagne les enfants dans leur réussite éducative](https://cctc-td.ca/soutien-scolaire-comment-le-cctc-accompagne-les-enfants-dans-leur-reussite-educative/) | Confirm current tutoring availability. |
| 2023-04-11 | [Entrepreneuriat féminin : Fatimé partage son succès dans l’artisanat](https://cctc-td.ca/entrepreneuriat-feminin-fatime-partage-son-succes-dans-lartisanat/) | Confirm permission and business details before reuse. |
| 2023-03-11 | [Volontariat et engagement communautaire : Pourquoi et comment s’impliquer ?](https://cctc-td.ca/volontariat-et-engagement-communautaire-pourquoi-et-comment-simpliquer/) | Verify volunteering opportunities. Removed unrelated placeholder heading. |

## Four event listings on hold

The [old homepage](https://cctc-td.ca/) displayed these 2027 dates under unrelated demonstration slugs. Its public calendar download returned no entries during review. Confirm the organizer, date, local time, venue, eligibility and registration capacity before creating any events. Do not treat the 2023 festival article as a booking announcement.

| Listing | Displayed dates | Issue |
| --- | --- | --- |
| [Women's entrepreneurship workshop](https://cctc-td.ca/event/use-hashtags-to-support-online/) | May 8–9 | No venue shown. Confirm whether this is an all-day workshop. |
| [Newcomer integration day](https://cctc-td.ca/event/uk-will-have-school-lesson/) | April 24–26 | A one-day title spans three dates. No venue shown. |
| [Chadian cultural festival](https://cctc-td.ca/event/provide-pure-water-and-fresh-food-fo/) | February 16–20 | Lists Mitchell, 57301, United States. Check against the June entry. |
| [Chadian cultural festival](https://cctc-td.ca/event/excitement-from-a-quote-about-charity-2/) | June 20–21 | Midnight boundaries and no venue. Confirm whether this is a separate event. |

## Private review and import

1. Open scratchpad/legacy-review/index.html locally. The preview includes six French texts and review notes. Keep the working files and archive out of public assets.
2. Inspect posts.json for the original URLs, timestamps, SHA-256 fingerprints of the downloaded pages and Studio draft fields. HTML embeds, theme labels, images, comment links and tracking markup are excluded. No English versions are inferred.
3. Review drafts.sql before any import. Use it only on a separately authorized isolated staging database with the CCTC schema. It inserts drafts in one transaction and skips existing locale and slug pairs. Compare returned slugs with the six above. Never replace an edited record automatically.
4. Review the staged drafts in Studio before publication. Decide how to display the original dates in the archive. Studio sets the publication date when publishing. Add root URL redirects to /blog/{slug} only after each approved French page is available. Verify the destination and feed.

## Reproduction and validation

Run node scripts/prepare-legacy-posts.mjs from the repository root with the local UTF-8 source snapshots in scratchpad. The importer reads source-feed.txt, source-post-sitemap.xml.txt and source-{slug}.txt for each article. It stops on a missing match or unexpected additional prose. Regeneration replaces the generated review files. Keep editorial changes separately. No connection to a database is made by this script.

The draft SQL was tested twice in a disposable PostgreSQL container with all 22 migrations. All six titles, slugs and bodies matched the source records. The second pass preserved a manual edit, added no duplicates and left the event table empty.

## Bilingual editorial drafts

Open scratchpad/bilingual-review/index.html to compare the six expanded French drafts and English translations. Expand each original for comparison. The 2023 dates apply only to the source material. Exercises and scenarios are editorial suggestions. They are not attributed to the people in the articles. Verify consent for Amina and Fatimé, current services and programme availability before publication. No event dates have been added.

The updated bilingual SQL requires migration 0023. It assigns the same category to both translations and leaves image selection to editors. The private preview in scratchpad/CCTC-blog.html uses original archive dates and illustrative artwork. No images or publication dates are assigned by this import.

The bilingual package is an alternative to the original SQL import. Both sets use the same French slugs. Use only one package on a clean authorized staging database. When a locale and slug already exist, the SQL skips that row. If the originals are already staged, review differences manually before editing French records in Studio. Compare the returned rows with the twelve expected drafts. The script does not publish, update or remove existing records.

Keep the private review directory outside the deployed app. Edit the fr and en fields in scratchpad/bilingual-review/posts.json. With the original scratchpad/legacy-review/posts.json present, run node scripts/prepare-bilingual-review.mjs under Node 24 to validate Studio fields and rebuild the bilingual preview and draft SQL. The original review files remain unchanged.
