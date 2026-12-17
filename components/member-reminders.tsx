import { createClient } from "@/lib/supabase/server";
import { ArrowDown } from "lucide-react";

type Reminder = {
  kind: "event" | "shift";
  title_fr: string;
  title_en: string | null;
  starts_at: string;
};

export async function MemberReminders({ locale }: { locale: string }) {
  const en = locale === "en";
  const client = await createClient();
  const { data: raw, error } = await client.rpc("my_upcoming_reminders");
  const data = raw as Reminder[] | null;
  if (!error && !data?.length) return null;
  const dates = new Intl.DateTimeFormat(en ? "en-CA" : "fr-CA", {
    timeZone: "America/Toronto",
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
  const reminders = [...(data ?? [])].sort(
    (a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at),
  );
  return (
    <section
      aria-labelledby="reminders-title"
      className="my-5 rounded-xl border border-paper-200 bg-paper-100 p-4 sm:p-5"
    >
      <h3 id="reminders-title" className="text-2xl text-ink-950">
        {en ? "Next 24 hours" : "Les prochaines 24 heures"}
      </h3>
      {error ? (
        <p className="mt-3 text-sm text-muted">
          {en
            ? "Upcoming reminders are temporarily unavailable."
            : "Les rappels à venir sont temporairement indisponibles."}
        </p>
      ) : (
        <>
          <p className="mt-1 text-sm text-muted">{en ? "Montréal time" : "Heure de Montréal"}</p>
          <ul className="mt-3 divide-y divide-paper-200">
            {reminders.map((entry, index) => {
              const event = entry.kind === "event";
              const translated = en && entry.title_en;
              const instant = Date.parse(entry.starts_at);
              return (
                <li key={`${entry.kind}-${entry.starts_at}-${entry.title_fr}-${index}`}>
                  <a
                    href={event ? "#events" : "#shifts"}
                    className="group flex items-center justify-between gap-3 py-3"
                  >
                    <span className="min-w-0">
                      <span className="block text-sm text-muted">
                        {event
                          ? en
                            ? "Event"
                            : "Événement"
                          : en
                            ? "Volunteer shift"
                            : "Quart de bénévolat"}
                        {Number.isFinite(instant) && (
                          <>
                            {" "}
                            · <time dateTime={entry.starts_at}>{dates.format(instant)}</time>
                          </>
                        )}
                      </span>
                      <span
                        lang={translated ? "en" : "fr"}
                        className="block font-medium text-ink-950 underline-offset-4 group-hover:underline"
                      >
                        {translated || entry.title_fr}
                      </span>
                    </span>
                    <ArrowDown aria-hidden="true" size={18} className="shrink-0 text-ember-700" />
                  </a>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
