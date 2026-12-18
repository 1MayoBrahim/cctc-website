import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { submission } from "../lib/cms.ts";
const dir = "scratchpad/bilingual-review";
const read = (p) => JSON.parse(readFileSync(p, "utf8"));
const rows = read(`${dir}/posts.json`);
const archive = read("scratchpad/legacy-review/posts.json");
assert.equal(rows.length, 6);
const esc = (value) =>
  value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const quote = (value) => `'${value.replaceAll("'", "''")}'`;
const unique = new Set();
const values = [];
const cards = rows.map(({ topic, source, originalPublishedAt, review, fr, en }, index) => {
  const category = {
    "Premiers pas": "integration",
    Amina: "integration",
    Festival: "culture",
    École: "education",
    Fatimé: "entrepreneuriat",
    Bénévolat: "benevolat",
  }[topic];
  assert.ok(category);
  const old = archive.find((x) => x.source === source);
  assert.ok(old && old.draft.slug === fr.slug && old.originalPublishedAt === originalPublishedAt);
  const columns = [fr, en]
    .map((draft, i) => {
      const post = submission.parse(draft);
      assert.equal(post.status, "draft");
      assert.equal(post.kind, "posts");
      assert.equal(post.locale, i ? "en" : "fr");
      assert.ok(post.excerpt && post.body_mdx && !unique.has(post.slug));
      unique.add(post.slug);
      values.push(
        `(${[post.slug, post.locale, post.title, post.excerpt, post.body_mdx, "draft"].map(quote).join(", ")}, (select id from public.post_categories where slug=${quote(category)}))`,
      );
      return `<article lang="${post.locale}"><b>${i ? "English" : "Français"}</b><h2>${esc(post.title)}</h2><p class="lead">${esc(post.excerpt)}</p>${post.body_mdx
        .split("\n\n")
        .map((p) => `<p>${esc(p)}</p>`)
        .join(
          "",
        )}<aside><strong>${i ? "Before publication" : "Avant publication"}</strong>${esc(review[post.locale])}</aside></article>`;
    })
    .join("");
  return `<section id="post${index}"><header><b>0${index + 1} / 06</b><h3>${esc(topic)}</h3><time>${esc(originalPublishedAt.slice(0, 10))}</time></header><details><summary>Original français · 2023</summary><h4>${esc(old.draft.title)}</h4><p>${esc(old.draft.body_mdx)}</p><a href="${encodeURI(source)}">Source CCTC</a></details><div class="pair">${columns}</div><a href="#top">Retour au sommaire ↑</a></section>`;
});
const nav = rows.map((r, i) => `<a href="#post${i}">${esc(r.topic)}</a>`).join("");
writeFileSync(
  `${dir}/index.html`,
  `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>CCTC · Relecture bilingue</title>
<style>
*{box-sizing:border-box}body{color:#152a3b;background:#fffaf2;font:17px/1.62 system-ui;margin:0 auto;padding:4vw;max-width:1250px}b,strong{color:#973d1c;font:700 .8rem system-ui;letter-spacing:.08em;text-transform:uppercase}h1,h2,h3{font:600 clamp(2rem,5vw,4rem)/1.08 Georgia;margin:.4em 0;text-wrap:balance}h2{font-size:clamp(1.65rem,3vw,2.2rem)}h3{font:600 1.2rem system-ui}nav,header{display:flex;flex-wrap:wrap;align-items:center;gap:.8rem}nav a{border:1px solid #bfbcad;border-radius:24px;padding:9px 17px;text-decoration:none}a{color:#81391e}a:hover{color:#152a3b;text-decoration:underline}section{margin-top:3rem;border-top:3px solid #db9826;padding:1rem 0}time{margin-left:auto;font-size:.9rem}details{background:#f1eadd;padding:1rem;margin:1rem 0 2rem}summary{cursor:pointer;font-weight:600}.pair{display:grid;grid-template-columns:1fr 1fr;gap:5%;margin-bottom:1rem}article{display:flex;flex-direction:column}p{margin:.3rem 0 1rem}.lead{font:1.25rem/1.5 Georgia}aside{margin-top:auto;border-left:3px solid #c68c2b;padding:.4rem 1rem;font-size:.92rem}strong{display:block;margin-bottom:5px}@media(max-width:760px){.pair{grid-template-columns:1fr;gap:2rem}time{margin-left:0}body{padding:1rem}}
</style><main id="top"><b>CCTC · Documents de travail · Drafts</b><h1>Six articles en deux langues</h1><p>Les dates indiquées sont celles des textes originaux. Les nouvelles versions attendent votre validation.</p><nav>${nav}</nav>${cards.join("")}</main></html>`,
);
writeFileSync(
  `${dir}/drafts.sql`,
  [
    "-- Isolated staging only. Import this set instead of the original drafts.",
    "begin;",
    "set local standard_conforming_strings = on;",
    "insert into public.posts (slug,locale,title,excerpt,body_mdx,status,category_id) values",
    values.join(",\n"),
    "on conflict (locale,slug) do nothing returning slug,locale,status;",
    "commit;",
  ].join("\n"),
);
