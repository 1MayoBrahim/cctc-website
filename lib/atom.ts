export type AtomEntry = {
  slug: string;
  title: string;
  titleLang?: string;
  summary?: string | null;
  summaryLang?: string;
  date: string;
};

export type AtomMeta = {
  title: string;
  subtitle: string;
  siteUrl: string;
  feedPath: string;
  indexPath: string;
  authorName: string;
  locale: string;
};

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function entryLines(entry: AtomEntry, meta: AtomMeta): string[] {
  const url = `${meta.siteUrl}${meta.indexPath}/${encodeURIComponent(entry.slug)}`;
  const titleAttr = entry.titleLang ? ` xml:lang="${escapeXml(entry.titleLang)}"` : "";
  const summaryAttr = entry.summaryLang ? ` xml:lang="${escapeXml(entry.summaryLang)}"` : "";
  const lines = [
    "  <entry>",
    `    <title${titleAttr}>${escapeXml(entry.title)}</title>`,
    `    <link rel="alternate" type="text/html" href="${escapeXml(url)}"/>`,
    `    <id>${escapeXml(url)}</id>`,
    `    <updated>${escapeXml(entry.date)}</updated>`,
  ];
  if (entry.summary) {
    lines.push(`    <summary${summaryAttr}>${escapeXml(entry.summary)}</summary>`);
  }
  lines.push("  </entry>");
  return lines;
}

export function buildAtomFeed(
  entries: AtomEntry[],
  meta: AtomMeta,
  now: Date = new Date(),
): string {
  const self = meta.siteUrl + meta.feedPath;
  const home = meta.siteUrl + meta.indexPath;
  const updated = entries[0]?.date ?? now.toISOString();
  const lines = [
    '<?xml version="1.0" encoding="utf-8"?>',
    `<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="${escapeXml(meta.locale)}">`,
    `  <title>${escapeXml(meta.title)}</title>`,
    `  <subtitle>${escapeXml(meta.subtitle)}</subtitle>`,
    `  <link rel="self" type="application/atom+xml" href="${escapeXml(self)}"/>`,
    `  <link rel="alternate" type="text/html" href="${escapeXml(home)}"/>`,
    `  <id>${escapeXml(home)}</id>`,
    `  <updated>${escapeXml(updated)}</updated>`,
    "  <author>",
    `    <name>${escapeXml(meta.authorName)}</name>`,
    "  </author>",
    ...entries.flatMap((entry) => entryLines(entry, meta)),
    "</feed>",
  ];
  return `${lines.join("\n")}\n`;
}
