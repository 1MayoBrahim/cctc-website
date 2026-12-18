import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const slugs = [
  "comment-le-cctc-aide-les-nouveaux-arrivants-a-sintegrer",
  "reussir-son-integration-au-canada-le-parcours-inspirant-de-amina",
  "festival-culturel-tchadien-une-celebration-de-nos-racines-et-de-notre-diversite",
  "soutien-scolaire-comment-le-cctc-accompagne-les-enfants-dans-leur-reussite-educative",
  "entrepreneuriat-feminin-fatime-partage-son-succes-dans-lartisanat",
  "volontariat-et-engagement-communautaire-pourquoi-et-comment-simpliquer",
];
const output = "scratchpad/legacy-review";
const source = (name) => readFileSync(`scratchpad/source-${name}.txt`, "utf8");
const feed = source("feed");
const map = source("post-sitemap.xml");
const items = feed.split("<item>").slice(1);
const records = slugs.map((slug) => {
  const url = `https://cctc-td.ca/${slug}/`;
  const page = source(slug);
  const matches = items.filter((item) => item.includes(`<link>${url}</link>`));
  assert.equal(matches.length, 1, slug);
  assert.ok(map.includes(`<loc>${url}</loc>`), slug);
  const [item] = matches;
  const title = item.match(/<title>([^<>]+)<\/title>/)?.[1];
  const date = item.match(/<pubDate>([^<>]+)<\/pubDate>/)?.[1];
  const published = page.match(/property="article:published_time" content="([^"]+)"/)?.[1];
  assert.ok(title && date && published, slug);
  assert.equal(Date.parse(date), Date.parse(published), slug);
  const html = item.match(/<content:encoded><!\[CDATA\[([\s\S]*?)\]\]><\/content:encoded>/)?.[1];
  assert.ok(html, slug);
  const paragraph = html.match(/^\s*<p(?:\s[^>]*)?>([^<>]+)<\/p>/);
  assert.ok(paragraph, slug);
  const body = paragraph[1].trim();
  assert.ok(
    body && !body.includes("&") && page.split('class="entry-content-inner"')[1]?.includes(body),
    slug,
  );
  // Stop on new prose instead of silently discarding a second paragraph.
  const rest = html
    .slice(paragraph[0].length)
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const filler = slug.startsWith("volontariat-")
    ? "Ipsum dolor sit amet consectetur adipiscing elit "
    : "";
  assert.equal(
    rest,
    `${filler}The post ${title} appeared first on Centre Communautaire Tchadien du Canada .`,
    slug,
  );
  return {
    source: url,
    originalPublishedAt: new Date(date).toISOString(),
    sourceSha256: createHash("sha256").update(page).digest("hex"),
    draft: {
      kind: "posts",
      slug,
      locale: "fr",
      title,
      excerpt: "",
      body_mdx: body,
      status: "draft",
    },
  };
});
mkdirSync(output, { recursive: true });
const save = (file, data) => writeFileSync(`${output}/${file}`, `${data}\n`);
save("posts.json", JSON.stringify(records, null, 2));
const quote = (value) => `'${value.replaceAll("'", "''")}'`;
const values = records.map(
  ({ draft: d }) => `(${[d.slug, d.locale, d.title, d.body_mdx, "draft"].map(quote).join(", ")})`,
);
save(
  "drafts.sql",
  [
    "-- Review before running in an isolated staging database only.",
    "begin;",
    "set local standard_conforming_strings = on;",
    "insert into public.posts (slug,locale,title,body_mdx,status) values",
    values.join(",\n"),
    "on conflict (locale,slug) do nothing returning slug,status;",
    "commit;",
  ].join("\n"),
);
const escapeHtml = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
save(
  "index.html",
  `<html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>CCTC | Archives</title><style>body{margin:auto;padding:4vw;max-width:46rem;font:18px/1.6 system-ui;color:#152938;background:#fffaf0}article{border-top:2px solid #cd672d;padding:2rem 0}h1,h2{line-height:1.2}a{color:#84401c}</style><h1>CCTC · Six brouillons de 2023</h1><p>Textes originaux à vérifier avant publication. Les dates sont celles du site source (UTC).</p>${records.map(({ draft: d, source, originalPublishedAt }, i) => `<article><time>${originalPublishedAt.slice(0, 10)}</time><h2>${escapeHtml(d.title)}</h2><p>${escapeHtml(d.body_mdx)}</p><p><strong>À vérifier</strong> · ${["Services actuels", "Consentement et chronologie du témoignage", "Date et lieu du festival", "Disponibilité du soutien scolaire", "Consentement et détails du témoignage", "Témoignages et missions disponibles"][i]}</p><a href="${source}">Article original</a></article>`).join("")}</html>`,
);
