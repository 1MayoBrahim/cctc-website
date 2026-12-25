import { type Collection, type Entry, pageSize, readEditorial, topics } from "@/lib/editorial";
import { ArrowLeft, ArrowUpRight, MapPin } from "lucide-react";
import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { BlogGrid, BlogStory, TopicNav, listing } from "./blog";

const messages = {
  fr: {
    evenements: {
      title: "Événements",
      eyebrow: "Au programme",
      lead: "Retrouvez les prochaines activités de la communauté tchadienne au Canada.",
      empty: "Aucune activité à venir n’est annoncée pour le moment.",
    },
    blog: {
      title: "Actualités",
      eyebrow: "Dernières nouvelles",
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
      eyebrow: "What’s on",
      lead: "Find upcoming activities for the Chadian community in Canada.",
      empty: "No upcoming activities have been announced yet.",
    },
    blog: {
      title: "News",
      eyebrow: "Latest stories",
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
  searchParams: Promise<{ page?: string | string[]; category?: string | string[] }>;
};
async function context({ params, searchParams }: EditorialProps, collection: Collection) {
  const { locale, slug } = await params;
  const rawPage = slug ? undefined : (await searchParams).page;
  if (rawPage !== undefined && (typeof rawPage !== "string" || !/^[1-9]\d{0,5}$/.test(rawPage)))
    notFound();
  const page = Number(rawPage ?? 1);
  const copy = locale === "en" ? messages.en : messages.fr;
  const base = `${locale === "en" ? "/en" : ""}/${collection}`;
  const filter = collection === "blog" && !slug ? (await searchParams).category : undefined;
  const categories = collection === "blog" && !slug ? await topics() : [];
  const active = categories?.find((c) => c.slug === filter);
  if (filter !== undefined && categories && !active) notFound();
  const entries =
    filter !== undefined && !categories
      ? null
      : await readEditorial(collection, locale, slug, page, active?.id);
  if (entries && !entries.length && (slug || page > 1)) notFound();
  return { categories, active, locale, slug, page, copy, base, entries, section: copy[collection] };
}

export async function editorialMetadata(
  props: EditorialProps,
  collection: Collection,
): Promise<Metadata> {
  const { active, slug, page, base, entries, section } = await context(props, collection);
  const entry = slug ? entries?.[0] : undefined;
  const suffix = slug ? `/${encodeURIComponent(slug)}` : listing("", page, active?.slug);
  const path = `/${collection}${suffix}`;
  return {
    title:
      entry?.title ??
      (active
        ? `${base.startsWith("/en/") ? active.name_en || active.name_fr : active.name_fr} · ${section.title}`
        : section.title),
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
        {entry.end ? (
          <>
            {formatter.formatRange(new Date(entry.date), new Date(entry.end))} ·{" "}
            {locale === "en" ? messages.en.zone : messages.fr.zone}
          </>
        ) : (
          <time dateTime={entry.date}>{formatter.format(new Date(entry.date))}</time>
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
  const { categories, active, locale, slug, page, copy, base, entries, section } = await context(
    props,
    collection,
  );
  setRequestLocale(locale);
  const entry = slug ? entries?.[0] : undefined;
  if (collection === "blog" && entry)
    return <BlogStory entry={entry} base={base} en={locale === "en"} />;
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
      {!slug && (
        <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.12em] text-ember-700 before:h-0.5 before:w-8 before:shrink-0 before:bg-ember-600">
          {section.eyebrow}
        </p>
      )}
      <h1
        lang={entry?.titleLang}
        className={`max-w-[22ch] text-balance text-4xl text-ink-950 sm:text-6xl lg:text-7xl ${slug ? "" : "mt-4"}`}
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
      {collection === "blog" && !slug && categories?.length ? (
        <TopicNav base={base} topics={categories} active={active} en={locale === "en"} />
      ) : null}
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
          {collection === "blog" ? (
            <BlogGrid entries={entries.slice(0, pageSize)} base={base} en={locale === "en"} />
          ) : (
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
          )}
          <div className="mt-6 flex flex-wrap gap-8 underline underline-offset-4">
            {page > 1 && <a href={listing(base, page - 1, active?.slug)}>{copy.previous}</a>}
            {entries.length > pageSize && (
              <a href={listing(base, page + 1, active?.slug)}>{copy.next}</a>
            )}
          </div>
        </>
      ) : entries === null || active ? (
        <div className="mt-10 border-l-4 border-saffron-500 bg-paper-50 p-7">
          <p className="text-lg">
            {entries === null
              ? copy.unavailable
              : locale === "en"
                ? "No articles in this category yet."
                : "Aucun article dans cette catégorie pour le moment."}
          </p>
          <a
            href="#contact"
            className="mt-4 inline-block py-2 font-medium text-ember-700 underline underline-offset-4"
          >
            {copy.contact}
          </a>
        </div>
      ) : (
        <section
          aria-labelledby="empty-title"
          className="mt-12 rounded-2xl border border-ink-950/10 bg-paper-50 p-8 sm:p-12"
        >
          <p
            className="font-body text-ember-700"
            style={{ fontSize: "clamp(0.9rem, 0.85rem + 0.2vw, 1rem)" }}
          >
            {locale === "en" ? "In preparation" : "En préparation"}
          </p>
          <h2
            id="empty-title"
            className="mt-5 max-w-[22ch] font-display text-ink-950"
            style={{
              fontSize: "clamp(1.75rem, 1.3rem + 1.6vw, 2.75rem)",
              lineHeight: 1.1,
              letterSpacing: "-0.02em",
            }}
          >
            {collection === "blog"
              ? locale === "en"
                ? "Fresh writing is on the way."
                : "De nouvelles publications arrivent."
              : locale === "en"
                ? "The next gathering is being planned."
                : "Le prochain rassemblement se prépare."}
          </h2>
          <p
            className="mt-6 max-w-[56ch] text-fog-700"
            style={{
              fontSize: "clamp(1rem, 0.96rem + 0.2vw, 1.12rem)",
              lineHeight: 1.6,
            }}
          >
            {collection === "blog"
              ? locale === "en"
                ? "While we prepare the next stories from the Centre, you can follow along through the newsletter, discover our mission, or write to us directly."
                : "Pendant que nous préparons les prochaines publications du Centre, vous pouvez suivre nos nouvelles par infolettre, découvrir notre mission ou nous écrire directement."
              : locale === "en"
                ? "The calendar is being updated. Subscribe to the newsletter to be notified as soon as a new activity opens, or reach out with an idea."
                : "Le calendrier est en cours de mise à jour. Abonnez-vous à l'infolettre pour être averti·e dès qu'une nouvelle activité est annoncée, ou proposez-nous une idée."}
          </p>
          <div className="mt-8 flex flex-wrap gap-x-3 gap-y-3">
            <a
              href={`${locale === "en" ? "/en" : ""}/infolettre`}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ember-600 px-5 py-3 text-sm font-semibold text-paper-50 transition hover:bg-ember-500"
            >
              {locale === "en" ? "Subscribe to the newsletter" : "S'abonner à l'infolettre"}
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
            <a
              href={`${locale === "en" ? "/en" : ""}/qui-sommes-nous`}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-ink-950/25 px-5 py-3 text-sm font-semibold text-ink-950 transition hover:border-ember-600 hover:text-ember-700"
            >
              {locale === "en" ? "About the Centre" : "Le Centre"}
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
            <a
              href={`${locale === "en" ? "/en" : ""}/contact`}
              className="inline-flex min-h-11 items-center gap-2 px-5 py-3 text-sm font-semibold text-ink-950 underline decoration-ember-600/40 underline-offset-4 transition hover:decoration-ember-600"
            >
              {copy.contact}
            </a>
          </div>
        </section>
      )}
    </article>
  );
}
