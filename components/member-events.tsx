import { createClient } from "@/lib/supabase/server";
import { CalendarDays } from "lucide-react";

const pageSize = 6;

function registrationStatus(status: string, en: boolean) {
  switch (status) {
    case "confirmed":
      return en ? "Confirmed" : "Confirmée";
    case "cancelled":
    case "canceled":
      return en ? "Cancelled" : "Annulée";
    case "pending":
      return en ? "Pending" : "En attente";
    case "waitlisted":
      return en ? "Waitlisted" : "Liste d’attente";
    case "attended":
      return en ? "Attended" : "Présence confirmée";
    default:
      return en ? "Status unavailable" : "Statut indisponible";
  }
}

export async function MemberEvents({
  locale,
  userId,
  page,
}: { locale: string; userId: string; page: number }) {
  const en = locale === "en";
  const prefix = en ? "/en" : "";
  const current = Number.isSafeInteger(page) && page > 0 ? page : 1;
  const offset = (current - 1) * pageSize;
  const client = await createClient();
  const { data, error } = await client
    .from("event_registrations")
    .select("id,status,created_at,events(slug,title_fr,title_en,starts_at,ends_at)")
    .eq("profile_id", userId)
    .order("created_at", { ascending: false })
    .order("id")
    .range(offset, offset + pageSize);
  const dates = new Intl.DateTimeFormat(en ? "en-CA" : "fr-CA", {
    timeZone: "America/Toronto",
    dateStyle: "medium",
    timeStyle: "short",
  });
  const heading = en ? "My event registrations" : "Mes inscriptions aux événements";
  return (
    <section
      id="events"
      aria-labelledby="events-title"
      className="my-8 scroll-mt-6 space-y-5 border-t border-paper-200 pt-7"
    >
      <h2 id="events-title" className="text-3xl text-ink-950">
        {heading}
      </h2>
      {error ? (
        <p role="alert" className="text-ember-700">
          {en
            ? "Unable to load your registrations. Please try again later."
            : "Impossible de charger vos inscriptions. Veuillez réessayer plus tard."}
        </p>
      ) : !data?.length ? (
        <p className="text-muted">
          {en ? "No registrations found." : "Aucune inscription trouvée."}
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
              const event = Array.isArray(row.events) ? row.events[0] : row.events;
              const start = Date.parse(event?.starts_at ?? "");
              const end = Date.parse(event?.ends_at ?? "");
              const created = Date.parse(row.created_at);
              return (
                <li
                  key={row.id}
                  className="space-y-3 rounded-xl border border-paper-200 bg-paper-100 p-4"
                >
                  <span className="inline-block rounded-full bg-ink-950 px-3 py-1 text-sm text-paper-50">
                    {registrationStatus(row.status, en)}
                  </span>
                  <h3 className="text-2xl">
                    {event?.slug && /^[\p{L}\p{N}_-]+$/u.test(event.slug) ? (
                      <a
                        href={`${prefix}/evenements/${encodeURIComponent(event.slug)}`}
                        lang={en && event.title_en ? "en" : "fr"}
                        className="underline decoration-1 underline-offset-4 hover:text-ember-700"
                      >
                        {en && event.title_en ? event.title_en : event.title_fr}
                      </a>
                    ) : en ? (
                      "Event details unavailable"
                    ) : (
                      "Détails de l’événement indisponibles"
                    )}
                  </h3>
                  {Number.isFinite(start) && (
                    <p className="flex items-start gap-2">
                      <CalendarDays size={18} className="mt-1 shrink-0" aria-hidden="true" />
                      <span>
                        {end > start ? dates.formatRange(start, end) : dates.format(start)}
                      </span>
                    </p>
                  )}
                  {Number.isFinite(created) && (
                    <p className="text-sm text-muted">
                      {en ? "Registered on" : "Inscription le"}{" "}
                      <time dateTime={row.created_at}>{dates.format(created)}</time>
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
            <a href={`?events=${current - 1}#events`} rel="prev" className="py-3 underline">
              {en ? "Previous page" : "Page précédente"}
            </a>
          )}
          <span>Page {current}</span>
          {(data?.length ?? 0) > pageSize && (
            <a href={`?events=${current + 1}#events`} rel="next" className="py-3 underline">
              {en ? "Next page" : "Page suivante"}
            </a>
          )}
        </nav>
      )}
    </section>
  );
}
