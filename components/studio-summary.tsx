import { auditLabel } from "@/lib/audit";
import { cad, giving } from "@/lib/dashboard";
import { CalendarDays, HeartHandshake, History } from "lucide-react";
import { reviewer } from "./studio-access";

export async function studioSummary(closed: boolean) {
  const { client, admin } = await reviewer();
  const now = new Date().toISOString();
  const [events, activity, totals, open] = await Promise.all([
    client
      .from("events")
      .select("slug,title_fr,title_en,starts_at")
      .eq("status", "published")
      .lte("published_at", now)
      .gt("starts_at", now)
      .order("starts_at")
      .order("slug")
      .limit(3),
    admin
      ? client
          .from("audit_log")
          .select("id,at,entity_type,action")
          .order("id", { ascending: false })
          .limit(4)
      : null,
    admin ? client.rpc("dashboard_giving") : null,
    admin && closed
      ? client
          .from("contact_requests")
          .select("id", { count: "exact", head: true })
          .eq("status", "new")
      : null,
  ]);
  return { events, activity, totals, openCount: open?.count };
}
export function StudioSummary({
  en,
  summary,
}: { en: boolean; summary: Awaited<ReturnType<typeof studioSummary>> }) {
  const { events, activity, totals } = summary;
  const prefix = en ? "/en" : "";
  const date = new Intl.DateTimeFormat(en ? "en-CA" : "fr-CA", {
    timeZone: "America/Toronto",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  });
  const failed = en ? "Temporarily unavailable" : "Temporairement indisponible";
  const parsed = giving.safeParse(totals?.data?.[0]);
  const card = "min-w-0 rounded-2xl border border-paper-200 bg-paper-50 p-5 md:p-6";
  const heading = "mb-4 flex items-center gap-3 text-2xl";
  const link =
    "inline-block py-3 text-sm font-semibold text-ember-700 underline underline-offset-4";
  return (
    <div className={activity ? "grid gap-4 lg:grid-cols-3" : ""}>
      <section className={card}>
        <h2 className={heading}>
          <CalendarDays aria-hidden="true" size={22} />
          {en ? "Upcoming events" : "Événements à venir"}
        </h2>
        {events.error ? (
          <p>{failed}</p>
        ) : !events.data?.length ? (
          <p>{en ? "No upcoming published events." : "Aucun événement publié à venir."}</p>
        ) : (
          <ul className="divide-y divide-paper-200">
            {events.data.map((event) => (
              <li key={event.slug} className="py-3">
                <time className="block text-sm text-muted" dateTime={event.starts_at}>
                  {date.format(new Date(event.starts_at))}
                </time>
                <a
                  className="font-semibold hover:underline"
                  href={`${prefix}/evenements/${encodeURIComponent(event.slug)}`}
                  lang={en && event.title_en ? "en" : "fr"}
                >
                  {en && event.title_en ? event.title_en : event.title_fr}
                </a>
              </li>
            ))}
          </ul>
        )}
        <a className={link} href={`${prefix}/studio/suivi?events=1`}>
          {en ? "View registrations" : "Voir les inscriptions"}
        </a>
      </section>
      {totals && (
        <section className="min-w-0 rounded-2xl bg-ink-950 p-5 text-paper-50 md:p-6">
          <h2 className={heading}>
            <HeartHandshake size={22} aria-hidden="true" className="text-saffron-500" />
            {en ? "Donations" : "Dons"}
          </h2>
          <p className="text-sm">
            {en ? "Successful donations · All time · CAD" : "Dons réussis · Depuis le début · CAD"}
          </p>
          {totals.error || !parsed.success ? (
            <p>{failed}</p>
          ) : (
            <>
              <p className="mt-3 font-display text-4xl">{cad(parsed.data.donation_cents, en)}</p>
              <p className="mt-2 text-sm">
                {en ? "Number of donations" : "Nombre de dons"} · {parsed.data.donation_count}
              </p>
              <div className="mt-6 border-t border-paper-200/30 pt-5">
                <h3 className="text-lg text-saffron-500">
                  {en ? "Test payments" : "Paiements de test"}
                </h3>
                <p className="mt-2 font-medium">
                  {cad(parsed.data.test_cents, en)} · {parsed.data.test_count}{" "}
                  {en ? "transactions" : "opérations"}
                </p>
                <p className="mt-2 text-sm">
                  {en ? "Excluded from donation totals." : "Exclus du total des dons."}
                </p>
              </div>
            </>
          )}
        </section>
      )}
      {activity && (
        <section className={card}>
          <h2 className={heading}>
            <History aria-hidden="true" size={22} />
            {en ? "Recent activity" : "Activité récente"}
          </h2>
          {activity.error ? (
            <p>{failed}</p>
          ) : !activity.data?.length ? (
            <p>{en ? "No recorded activity." : "Aucune activité enregistrée."}</p>
          ) : (
            <ol className="divide-y divide-paper-200">
              {activity.data.map((entry) => (
                <li key={entry.id} className="py-2">
                  <p className="font-medium">
                    {auditLabel("entity", entry.entity_type, en)} ·{" "}
                    {auditLabel("action", entry.action, en)}
                  </p>
                  <time className="text-sm text-muted" dateTime={entry.at}>
                    {date.format(new Date(entry.at))}
                  </time>
                </li>
              ))}
            </ol>
          )}
          <a href={`${prefix}/studio/journal`} className={link}>
            {en ? "View full activity" : "Voir toute l’activité"}
          </a>
        </section>
      )}
    </div>
  );
}
