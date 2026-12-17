import { createClient } from "@/lib/supabase/server";
import { CalendarDays, MapPin } from "lucide-react";

const pageSize = 6;

function shiftStatus(status: string, en: boolean) {
  switch (status) {
    case "scheduled":
      return en ? "Scheduled" : "Prévu";
    case "attended":
      return en ? "Attended" : "Présence confirmée";
    case "absent":
      return en ? "Absent" : "Absence";
    case "cancelled":
      return en ? "Cancelled" : "Annulé";
    default:
      return en ? "Status unavailable" : "Statut indisponible";
  }
}

function duration(minutes: number) {
  return `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
}

export async function MemberShifts({
  locale,
  userId,
  page,
}: { locale: string; userId: string; page: number }) {
  const en = locale === "en";
  const current = Number.isSafeInteger(page) && page > 0 ? page : 1;
  const offset = (current - 1) * pageSize;
  const client = await createClient();
  const [{ data, error }, total] = await Promise.all([
    client
      .from("volunteer_shifts")
      .select("id,title,location,starts_at,ends_at,status,minutes")
      .eq("profile_id", userId)
      .order("starts_at", { ascending: false })
      .order("id")
      .range(offset, offset + pageSize),
    client.rpc("my_volunteer_minutes"),
  ]);
  if (!error && current === 1 && !data?.length) return null;
  const minutes = Number(total.data);
  const heading = en ? "My volunteer shifts" : "Mes quarts de bénévolat";
  const dates = new Intl.DateTimeFormat(en ? "en-CA" : "fr-CA", {
    timeZone: "America/Toronto",
    dateStyle: "medium",
    timeStyle: "short",
  });
  return (
    <section
      id="shifts"
      aria-labelledby="shifts-title"
      className="my-8 scroll-mt-6 space-y-5 border-t border-paper-200 pt-7"
    >
      <h2 id="shifts-title" className="text-3xl text-ink-950">
        {heading}
      </h2>
      {total.error || total.data == null || !Number.isSafeInteger(minutes) || minutes < 0 ? (
        <p className="text-muted">
          {en
            ? "Total volunteer hours are unavailable."
            : "Le total des heures de bénévolat est indisponible."}
        </p>
      ) : (
        <p className="border-l-4 border-saffron-500 pl-4">
          <span className="text-sm text-muted">
            {en ? "Total volunteer hours" : "Total des heures de bénévolat"}
          </span>
          <strong className="block text-xl tabular-nums">{duration(minutes)}</strong>
        </p>
      )}
      {error ? (
        <p role="alert" className="text-ember-700">
          {en
            ? "Unable to load your shifts. Please try again later."
            : "Impossible de charger vos quarts de bénévolat. Veuillez réessayer plus tard."}
        </p>
      ) : !data?.length ? (
        <p className="text-muted">
          {en ? "No shifts on this page." : "Aucun quart sur cette page."}
        </p>
      ) : (
        <>
          <p className="text-sm text-muted">
            {en
              ? "All times are shown in Montréal time."
              : "Les heures indiquées sont celles de Montréal."}
          </p>
          <ul className="space-y-4">
            {data.slice(0, pageSize).map((row) => {
              const start = Date.parse(row.starts_at);
              const end = Date.parse(row.ends_at);
              return (
                <li
                  key={row.id}
                  className="space-y-3 rounded-xl border border-paper-200 bg-paper-100 p-4"
                >
                  <span className="inline-block rounded-full bg-ink-950 px-3 py-1 text-sm text-paper-50">
                    {shiftStatus(row.status, en)}
                  </span>
                  <h3 className="text-2xl">{row.title}</h3>
                  {Number.isFinite(start) && (
                    <p className="flex items-start gap-2">
                      <CalendarDays size={18} className="mt-1 shrink-0" aria-hidden="true" />
                      <span>
                        {end > start ? dates.formatRange(start, end) : dates.format(start)}
                      </span>
                    </p>
                  )}
                  {row.location && (
                    <p className="flex items-start gap-2">
                      <MapPin size={18} className="mt-1 shrink-0" aria-hidden="true" />
                      {row.location}
                    </p>
                  )}
                  {row.status === "attended" &&
                    Number.isSafeInteger(row.minutes) &&
                    row.minutes >= 0 && (
                      <p className="text-sm text-muted">
                        {en ? "Time recorded" : "Temps enregistré"} · {duration(row.minutes)}
                      </p>
                    )}
                </li>
              );
            })}
          </ul>
        </>
      )}
      {(current > 1 || (data?.length ?? 0) > pageSize) && (
        <nav
          aria-label={heading}
          className="flex flex-wrap items-center justify-between gap-3 text-sm"
        >
          {current > 1 && (
            <a href={`?shifts=${current - 1}#shifts`} rel="prev" className="py-3 underline">
              {en ? "Previous page" : "Page précédente"}
            </a>
          )}
          <span>Page {current}</span>
          {(data?.length ?? 0) > pageSize && (
            <a href={`?shifts=${current + 1}#shifts`} rel="next" className="py-3 underline">
              {en ? "Next page" : "Page suivante"}
            </a>
          )}
        </nav>
      )}
    </section>
  );
}
