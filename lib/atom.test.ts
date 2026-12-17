import { describe, expect, it } from "vitest";
import { buildAtomFeed } from "./atom";

const meta = {
  title: "News — CCTC",
  subtitle: "Stories from the Centre.",
  siteUrl: "https://cctc-td.ca",
  feedPath: "/en/blog/feed.xml",
  indexPath: "/en/blog",
  authorName: "CCTC",
  locale: "en",
};
const now = new Date("2026-12-17T09:00:00Z");

describe("buildAtomFeed", () => {
  it("emits a well-formed feed envelope with the Atom namespace", () => {
    const xml = buildAtomFeed([], meta, now);
    expect(xml).toMatch(/^<\?xml version="1\.0" encoding="utf-8"\?>\n/);
    expect(xml).toContain('xmlns="http://www.w3.org/2005/Atom"');
    expect(xml).toContain('xml:lang="en"');
    expect(xml).toContain("<title>News — CCTC</title>");
    expect(xml).toContain(
      '<link rel="self" type="application/atom+xml" href="https://cctc-td.ca/en/blog/feed.xml"/>',
    );
    expect(xml).toContain(
      '<link rel="alternate" type="text/html" href="https://cctc-td.ca/en/blog"/>',
    );
    expect(xml).toContain("<id>https://cctc-td.ca/en/blog</id>");
    expect(xml.trim().endsWith("</feed>")).toBe(true);
  });

  it("uses the first entry's date as the feed updated timestamp", () => {
    const xml = buildAtomFeed(
      [{ slug: "latest", title: "Latest", date: "2026-12-10T12:00:00Z" }],
      meta,
      now,
    );
    expect(xml).toContain("<updated>2026-12-10T12:00:00Z</updated>");
  });

  it("falls back to now when there are no entries", () => {
    const xml = buildAtomFeed([], meta, now);
    expect(xml).toContain("<updated>2026-12-17T09:00:00.000Z</updated>");
  });

  it("includes one entry per post with escaped XML and alt-text language", () => {
    const xml = buildAtomFeed(
      [
        {
          slug: "hello",
          title: "Hello & welcome <everyone>",
          titleLang: "en",
          summary: "Quote \"fun\" & 'joy'",
          summaryLang: "en",
          date: "2026-12-10T12:00:00Z",
        },
      ],
      meta,
      now,
    );
    expect(xml).toContain('<title xml:lang="en">Hello &amp; welcome &lt;everyone&gt;</title>');
    expect(xml).toContain(
      '<summary xml:lang="en">Quote &quot;fun&quot; &amp; &apos;joy&apos;</summary>',
    );
    expect(xml).toContain(
      '<link rel="alternate" type="text/html" href="https://cctc-td.ca/en/blog/hello"/>',
    );
    expect(xml).toContain("<id>https://cctc-td.ca/en/blog/hello</id>");
    expect(xml).toContain("<updated>2026-12-10T12:00:00Z</updated>");
  });

  it("omits the summary element when the entry has no summary", () => {
    const xml = buildAtomFeed(
      [{ slug: "quiet", title: "Quiet post", date: "2026-12-10T12:00:00Z" }],
      meta,
      now,
    );
    expect(xml).not.toContain("<summary");
  });
});
