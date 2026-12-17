import { readEditorial } from "@/lib/editorial";
import { ArrowUpRight, Clock, MapPin } from "lucide-react";
import { getTranslations } from "next-intl/server";

const limit = 3;
const monthsFr = [
  "janv",
  "févr",
  "mars",
  "avr",
  "mai",
  "juin",
  "juil",
  "août",
  "sept",
  "oct",
  "nov",
  "déc",
];
const monthsEn = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export async function UpcomingEvents({ locale }: { locale: string }) {
  const entries = await readEditorial("evenements", locale, undefined, 1);
  if (!entries?.length) return null;
  const upcoming = entries.slice(0, limit);
  const t = await getTranslations("home");
  const english = locale === "en";
  const prefix = english ? "/en" : "";
  const months = english ? monthsEn : monthsFr;
  const timeFormatter = new Intl.DateTimeFormat(english ? "en-CA" : "fr-CA", {
    timeZone: "America/Toronto",
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <section
      aria-labelledby="home-events-title"
      className="mx-auto max-w-xl px-5 py-14 md:px-10 lg:py-20"
    >
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.12em] text-ember-700 before:h-0.5 before:w-8 before:shrink-0 before:bg-ember-600">
            {t("eventsEyebrow")}
          </p>
          <h2
            id="home-events-title"
            className="mt-4 text-balance text-4xl text-ink-950 sm:text-5xl"
          >
            {t("eventsTitle")}
          </h2>
          <p className="mt-4 max-w-[52ch] text-lg text-muted">{t("eventsLead")}</p>
        </div>
        <a
          href={`${prefix}/evenements`}
          className="inline-flex items-center gap-2 py-3 font-medium underline-offset-4 hover:underline hover:text-ember-700"
        >
          {t("eventsAll")}
          <ArrowUpRight size={18} aria-hidden="true" />
        </a>
      </div>
      <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {upcoming.map((item) => {
          const starts = new Date(item.date);
          const day = starts.toLocaleDateString(english ? "en-CA" : "fr-CA", {
            timeZone: "America/Toronto",
            day: "2-digit",
          });
          const monthIndex =
            Number(
              starts.toLocaleDateString("en-CA", {
                timeZone: "America/Toronto",
                month: "numeric",
              }),
            ) - 1;
          const month = months[monthIndex] ?? "";
          return (
            <li key={item.slug} className="relative">
              <article className="group flex h-full flex-col gap-4 rounded-xl border border-paper-200 bg-paper-50 p-6 transition-shadow motion-safe:hover:-translate-y-0.5 hover:border-ember-600 hover:shadow-[0_12px_28px_rgba(11,24,48,0.10)]">
                <div className="flex items-start gap-4">
                  <div className="flex w-16 shrink-0 flex-col items-center rounded-md bg-ink-950 py-2 font-display leading-none text-paper-50">
                    <span className="text-2xl">{day}</span>
                    <span className="mt-1 text-[0.7rem] uppercase tracking-[0.1em] text-saffron-500">
                      {month}
                    </span>
                  </div>
                  <h3 lang={item.titleLang} className="text-2xl text-ink-950">
                    <a
                      href={`${prefix}/evenements/${encodeURIComponent(item.slug)}`}
                      className="after:absolute after:inset-0 group-hover:text-ember-700 group-hover:underline underline-offset-4"
                    >
                      {item.title}
                    </a>
                  </h3>
                </div>
                {item.summary && (
                  <p lang={item.summaryLang} className="line-clamp-3 text-muted">
                    {item.summary}
                  </p>
                )}
                <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock size={14} aria-hidden="true" className="text-ember-700" />
                    {timeFormatter.format(starts)}
                  </span>
                  {item.place && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin size={14} aria-hidden="true" className="text-ember-700" />
                      {item.place}
                    </span>
                  )}
                </div>
              </article>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
