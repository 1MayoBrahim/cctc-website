import { readEditorial } from "@/lib/editorial";
import { buildIcs } from "@/lib/ics";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ locale: string; slug: string }> },
) {
  const { locale, slug } = await params;
  const entries = await readEditorial("evenements", locale, slug, 1);
  if (!entries)
    return new Response(null, { status: 503, headers: { "Cache-Control": "no-store" } });
  const entry = entries[0];
  if (!entry || !entry.end) notFound();
  const site = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").origin;
  const prefix = locale === "en" ? "/en" : "";
  const body = buildIcs({
    uid: `${slug}@cctc-td.ca`,
    start: entry.date,
    end: entry.end,
    summary: entry.title,
    description: entry.summary,
    location: entry.place,
    url: `${site}${prefix}/evenements/${encodeURIComponent(slug)}`,
  });
  return new Response(body, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${encodeURIComponent(slug)}.ics"`,
      "Cache-Control": "no-store",
    },
  });
}
