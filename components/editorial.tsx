import { type Collection, type Entry, pageSize, readEditorial } from "@/lib/editorial";
import { ArrowLeft, ArrowUpRight, MapPin } from "lucide-react";
import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

const messages = {
  fr: {
    evenements: {
      title: "Événements",
      lead: "Retrouvez les prochaines activités de la communauté tchadienne au Canada.",
      empty: "Aucune activité à venir n’est annoncée pour le moment.",
    },
    blog: {
      title: "Actualités",
      lead: "Les nouvelles et les annonces du Centre Communautaire Tchadien du Canada.",
      empty: "Aucune actualité n’est publiée pour le moment.",
    },
    unavailable: "Le contenu est temporairement indisponible. Veuillez réessayer plus tard.",
    contact: "Nous joindre",
    next: "Page suivante",
    previous: "Page précédente",
    zone: "Heure de Montréal",
  },
  en: {
    evenements: {
      title: "Events",
      lead: "Find upcoming activities for the Chadian community in Canada.",
      empty: "No upcoming activities have been announced yet.",
    },
    blog: {
      title: "News",
      lead: "News and announcements from the Chadian Community Centre of Canada.",
      empty: "No news has been published yet.",
    },
    unavailable: "This content is temporarily unavailable. Please try again later.",
    contact: "Contact us",
    next: "Next page",
    previous: "Previous page",
    zone: "Montréal time",
  },
};
export type EditorialProps = {
  params: Promise<{ locale: string; slug?: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
};
async function context({ params, searchParams }: EditorialProps, collection: Collection) {
  const { locale, slug } = await params;
  const rawPage = slug ? undefined : (await searchParams).page;
  if (rawPage !== undefined && (typeof rawPage !== "string" || !/^[1-9]\d{0,5}$/.test(rawPage)))
    notFound();
  const page = Number(rawPage ?? 1);
  const copy = locale === "en" ? messages.en : messages.fr;
  const base = `${locale === "en" ? "/en" : ""}/${collection}`;
  const entries = await readEditorial(collection, locale, slug, page);
  if (entries && !entries.length && (slug || page > 1)) notFound();
  return { locale, slug, page, copy, base, entries, section: copy[collection] };
}

export async function editorialMetadata(
  props: EditorialProps,
  collection: Collection,
): Promise<Metadata> {
  const { slug, page, base, entries, section } = await context(props, collection);
  const entry = slug ? entries?.[0] : undefined;
  const suffix = slug ? `/${encodeURIComponent(slug)}` : page > 1 ? `?page=${page}` : "";
  const path = `/${collection}${suffix}`;
  return {
    title: entry?.title ?? section.title,
    description: entry?.summary?.slice(0, 180) || section.lead,
    robots: entries ? undefined : { index: false },
    alternates: {
      canonical: base + suffix,
      languages:
        collection === "evenements" || (!slug && page === 1)
          ? { fr: path, en: `/en${path}` }
          : undefined,
    },
  };
}

function Dateline({ entry, locale }: { entry: Entry; locale: string }) {
  const formatter = new Intl.DateTimeFormat(locale === "en" ? "en-CA" : "fr-CA", {
    timeZone: "America/Toronto",
    dateStyle: "long",
    timeStyle: entry.end ? "short" : undefined,
  });
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-medium text-ember-700">
      <span>
        <time dateTime={entry.date}>{formatter.format(new Date(entry.date))}</time>
        {entry.end && (
          <>
            {" "}
            – <time dateTime={entry.end}>{formatter.format(new Date(entry.end))}</time> ·{" "}
            {locale === "en" ? messages.en.zone : messages.fr.zone}
          </>
        )}
      </span>
      {entry.place && (
        <span className="inline-flex items-center gap-1 text-muted">
          <MapPin size={16} aria-hidden="true" />
          {entry.place}
        </span>
      )}
    </div>
  );
}

export async function Editorial({
  collection,
  ...props
}: EditorialProps & { collection: Collection }) {
  const { locale, slug, page, copy, base, entries, section } = await context(props, collection);
  setRequestLocale(locale);
  const entry = slug ? entries?.[0] : undefined;
  return (
    <article className="mx-auto [overflow-wrap:anywhere] max-w-xl px-5 py-14 md:px-10 lg:py-20">
      {slug && (
        <a
          href={base}
          className="mb-8 inline-flex items-center gap-2 py-2 font-medium underline-offset-4 hover:underline"
        >
          <ArrowLeft aria-hidden="true" size={18} />
          {section.title}
        </a>
      )}
      <h1
        lang={entry?.titleLang}
        className="max-w-[22ch] text-balance text-4xl text-ink-950 sm:text-6xl lg:text-7xl"
      >
        {entry?.title ?? section.title}
      </h1>
      {!slug && <p className="mt-6 max-w-[50ch] text-xl text-muted">{section.lead}</p>}
      {!slug && (
        <a
          className="inline-flex py-3 font-medium text-ember-700 underline underline-offset-4"
          href={base + (collection === "blog" ? "/feed.xml" : "/feed.ics")}
        >
          {collection === "blog"
            ? locale === "en"
              ? "News feed (Atom)"
              : "Fil d’actualités (Atom)"
            : locale === "en"
              ? "Download event calendar"
              : "Télécharger le calendrier"}
        </a>
      )}
      {entry ? (
        <div className="mt-9 max-w-prose border-t border-saffron-500 pt-6">
          <Dateline entry={entry} locale={locale} />
          {entry.end && Date.parse(entry.end) > Date.now() && (
            <div className="mt-6 flex flex-wrap gap-3">
              {Date.parse(entry.date) > Date.now() && (
                <a
                  className="inline-block rounded-full bg-ember-700 px-6 py-3 text-paper-50"
                  href={`${locale === "en" ? "/en" : ""}/inscription-evenement?slug=${encodeURIComponent(entry.slug)}`}
                >
                  {locale === "en" ? "Register for this event" : "Inscription"}
                </a>
              )}
              <a
                className="inline-block rounded-full border border-ink-950 px-6 py-3 font-medium text-ink-950"
                href={`${locale === "en" ? "/en" : ""}/evenements/${encodeURIComponent(entry.slug)}/ics`}
                download={`${entry.slug}.ics`}
              >
                {locale === "en" ? "Add to calendar" : "Ajouter au calendrier"}
              </a>
            </div>
          )}
          {entry.summary && (
            <p lang={entry.summaryLang} className="mt-8 whitespace-pre-line text-xl">
              {entry.summary}
            </p>
          )}
          {/* Keep authored MDX inert until an approved renderer is available. */}
          {entry.body && (
            <div className="mt-6 whitespace-pre-wrap text-lg leading-relaxed">{entry.body}</div>
          )}
        </div>
      ) : entries?.length ? (
        <>
          <ul className="mt-12">
            {entries.slice(0, pageSize).map((item) => (
              <li key={item.slug} className="border-t border-paper-200">
                <a href={`${base}/${encodeURIComponent(item.slug)}`} className="group block py-8">
                  <Dateline entry={item} locale={locale} />
                  <h2
                    lang={item.titleLang}
                    className="mt-4 flex items-center justify-between gap-5 text-3xl text-ink-950 group-hover:text-ember-700 sm:text-4xl"
                  >
                    {item.title}
                    <ArrowUpRight size={24} className="shrink-0" aria-hidden="true" />
                  </h2>
                  {item.summary && (
                    <p
                      lang={item.summaryLang}
                      className="mt-3 line-clamp-2 max-w-prose text-lg text-muted"
                    >
                      {item.summary}
                    </p>
                  )}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-8 underline underline-offset-4">
            {page > 1 && (
              <a href={page === 2 ? base : `${base}?page=${page - 1}`}>{copy.previous}</a>
            )}
            {entries.length > pageSize && <a href={`${base}?page=${page + 1}`}>{copy.next}</a>}
          </div>
        </>
      ) : (
        <div className="mt-10 border-l-4 border-saffron-500 bg-paper-50 p-7">
          <p className="text-lg">{entries === null ? copy.unavailable : section.empty}</p>
          <a
            href="#contact"
            className="mt-4 inline-block py-2 font-medium text-ember-700 underline underline-offset-4"
          >
            {copy.contact}
          </a>
        </div>
      )}
    </article>
  );
}
