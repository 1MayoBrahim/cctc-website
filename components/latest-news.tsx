import { Cover } from "@/components/blog";
import { readEditorial } from "@/lib/editorial";
import { ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";

const limit = 3;

export async function LatestNews({ locale }: { locale: string }) {
  const entries = await readEditorial("blog", locale, undefined, 1);
  if (!entries?.length) return null;
  const latest = entries.slice(0, limit);
  const t = await getTranslations("home");
  const english = locale === "en";
  const prefix = english ? "/en" : "";
  const dateFormatter = new Intl.DateTimeFormat(english ? "en-CA" : "fr-CA", {
    timeZone: "America/Toronto",
    dateStyle: "long",
  });

  return (
    <section
      aria-labelledby="home-news-title"
      className="mx-auto max-w-xl px-5 py-14 md:px-10 lg:py-20"
    >
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.12em] text-ember-700 before:h-0.5 before:w-8 before:shrink-0 before:bg-ember-600">
            {t("newsEyebrow")}
          </p>
          <h2 id="home-news-title" className="mt-4 text-balance text-4xl text-ink-950 sm:text-5xl">
            {t("newsTitle")}
          </h2>
          <p className="mt-4 max-w-[52ch] text-lg text-muted">{t("newsLead")}</p>
        </div>
        <a
          href={`${prefix}/blog`}
          className="inline-flex items-center gap-2 py-3 font-medium underline-offset-4 hover:text-ember-700 hover:underline"
        >
          {t("newsAll")}
          <ArrowUpRight size={18} aria-hidden="true" />
        </a>
      </div>
      <ul className="mt-10 grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
        {latest.map((item, i) => (
          <li key={item.slug} className="relative min-w-0">
            <a
              href={`${prefix}/blog/${encodeURIComponent(item.slug)}`}
              className="group flex h-full flex-col gap-5 after:absolute after:inset-0"
            >
              <Cover entry={item} priority={i === 0} />
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
                {item.category && (
                  <span className="font-semibold text-ember-700">
                    {english && item.category.name_en
                      ? item.category.name_en
                      : item.category.name_fr}
                  </span>
                )}
                <time dateTime={item.date}>{dateFormatter.format(new Date(item.date))}</time>
              </div>
              <h3
                lang={item.titleLang}
                className="text-balance text-2xl text-ink-950 group-hover:text-ember-700 sm:text-3xl"
              >
                {item.title}
              </h3>
              {item.summary && (
                <p lang={item.summaryLang} className="line-clamp-3 text-muted">
                  {item.summary}
                </p>
              )}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
