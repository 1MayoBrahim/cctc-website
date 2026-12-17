import { type Entry, pageSize, readEditorial } from "@/lib/editorial";
import { buildIcsCalendar } from "@/lib/ics";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const entries: Entry[] = [];
  for (let page = 1; ; page++) {
    const batch = await readEditorial("evenements", locale, undefined, page);
    if (!batch)
      return new Response(null, { status: 503, headers: { "Cache-Control": "no-store" } });
    entries.push(...batch.slice(0, pageSize));
    if (batch.length <= pageSize) break;
  }
  const site = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").origin;
  const prefix = locale === "en" ? "/en" : "";
  const events = entries
    .filter((entry): entry is typeof entry & { end: string } => typeof entry.end === "string")
    .map((entry) => ({
      uid: `${entry.slug}@cctc-td.ca`,
      start: entry.date,
      end: entry.end,
      summary: entry.title,
      description: entry.summary,
      location: entry.place,
      url: `${site}${prefix}/evenements/${encodeURIComponent(entry.slug)}`,
    }));
  const body = buildIcsCalendar(events);
  return new Response(body, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="cctc-events.ics"',
      "Cache-Control": "no-store",
    },
  });
}
