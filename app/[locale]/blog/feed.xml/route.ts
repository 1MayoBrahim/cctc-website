import { buildAtomFeed } from "@/lib/atom";
import { readEditorial } from "@/lib/editorial";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const entries = await readEditorial("blog", locale, undefined, 1);
  if (!entries)
    return new Response(null, { status: 503, headers: { "Cache-Control": "no-store" } });
  const en = locale === "en";
  const site = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").origin;
  const prefix = en ? "/en" : "";
  const body = buildAtomFeed(
    entries.map((entry) => ({
      slug: entry.slug,
      title: entry.title,
      titleLang: entry.titleLang,
      summary: entry.summary,
      summaryLang: entry.summaryLang,
      date: entry.date,
    })),
    {
      title: en ? "News — CCTC" : "Actualités — CCTC",
      subtitle: en
        ? "Stories and announcements from the Chadian Community Centre of Canada."
        : "Nouvelles et annonces du Centre Communautaire Tchadien du Canada.",
      siteUrl: site,
      feedPath: `${prefix}/blog/feed.xml`,
      indexPath: `${prefix}/blog`,
      authorName: "CCTC",
      locale,
    },
  );
  return new Response(body, {
    headers: {
      "Content-Type": "application/atom+xml; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
