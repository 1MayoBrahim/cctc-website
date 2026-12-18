import type { IncomingMessage, ServerResponse } from "node:http";

export function serveEditorial(req: IncomingMessage, res: ServerResponse) {
  const { pathname, searchParams } = new URL(req.url ?? "/", "http://localhost");
  const event = pathname === "/rest/v1/events";
  const locale = searchParams.get("locale");
  const slug = searchParams.get("slug");
  if (
    searchParams.get("status") !== "eq.published" ||
    !searchParams.get("published_at")?.startsWith("lte.") ||
    (event && !slug && !searchParams.get("ends_at")?.startsWith("gte.")) ||
    (!event && !["eq.fr", "eq.en"].includes(locale ?? "")) ||
    slug === "eq.offline"
  ) {
    res.writeHead(400).end(JSON.stringify({ message: "Fixture query rejected" }));
    return;
  }
  const published_at = "2025-01-05T14:00:00+00:00";
  const row = event
    ? {
        slug: "atelier",
        published_at,
        title_fr: "Atelier de lecture",
        title_en: "Reading workshop",
        description_fr: "Lecture en groupe",
        description_en: "Group reading",
        starts_at: "2099-01-06T14:00:00+00:00",
        ends_at: "2099-01-06T15:00:00+00:00",
        location: { name: "Bibliothèque", city: "Laval" },
      }
    : {
        post_categories: {
          id: "10000000-0000-4000-8000-000000000001",
          slug: "culture",
          name_fr: "Culture",
          name_en: "Culture",
        },
        slug: "bulletin",
        published_at,
        title: locale === "eq.en" ? "Community update" : "Nouvelles du Centre",
        excerpt: null,
        body_mdx: "<script>window.injected = true</script>",
      };
  res.end(
    JSON.stringify(
      (slug && slug !== `eq.${row.slug}`) || Number(searchParams.get("offset")) > 0 ? [] : [row],
    ),
  );
}
