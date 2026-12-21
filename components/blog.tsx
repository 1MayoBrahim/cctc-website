import type { Entry, Topic } from "@/lib/editorial";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

export function listing(base: string, page: number, category?: string) {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (page > 1) params.set("page", String(page));
  return params.size ? `${base}?${params}` : base;
}
function label(topic: Topic, en: boolean) {
  return en ? topic.name_en || topic.name_fr : topic.name_fr;
}
export function TopicNav({
  base,
  topics,
  active,
  en,
}: { base: string; topics: Topic[]; active?: Topic; en: boolean }) {
  return (
    <nav
      aria-label={en ? "News categories" : "Catégories des actualités"}
      className="mt-6 flex flex-wrap gap-2 border-y border-paper-200 py-5"
    >
      {[undefined, ...topics].map((t) => (
        <a
          key={t?.id ?? "all"}
          href={listing(base, 1, t?.slug)}
          aria-current={active === t ? "page" : undefined}
          className="inline-flex min-h-11 items-center rounded-full border border-fog-500 px-4 text-sm font-medium hover:border-ember-700 aria-[current=page]:border-ink-950 aria-[current=page]:bg-ink-950 aria-[current=page]:text-paper-50"
        >
          {t ? label(t, en) : en ? "All news" : "Tout voir"}
        </a>
      ))}
    </nav>
  );
}
export function Cover({ entry, priority = false }: { entry: Entry; priority?: boolean }) {
  const key = entry.slug;
  const variant = Array.from(key).reduce((n, c) => n + c.charCodeAt(0), 0) % 3;
  return (
    <div className="aspect-[16/9] overflow-hidden rounded-tr-[4rem] rounded-bl-[2rem] bg-paper-200 transition duration-700 ease-[var(--ease-brand)] motion-safe:group-hover:scale-[1.02]">
      {entry.image ? (
        <img
          className="size-full object-cover"
          src={entry.image.src}
          alt={entry.image.alt}
          loading={priority ? "eager" : "lazy"}
        />
      ) : (
        <svg viewBox="0 0 640 360" className="size-full" aria-hidden="true">
          <rect width="640" height="360" fill={["#f5ce79", "#173451", "#f4dfc1"][variant]} />
          {entry.category?.slug === "education" ? (
            <g>
              <circle cx="320" cy="126" r="91" fill="#da652c" />
              <path d="M74 107L320 214 566 107V269L320 350 74 269Z" fill="#10283b" />
              <path
                d="M105 73Q240 74 320 169Q400 74 535 73V244Q405 244 320 318Q235 244 105 244Z"
                fill="#fff7dd"
                stroke="#a94823"
                strokeWidth="6"
              />
              <path d="M320 169V318" stroke="#a94823" strokeWidth="6" />
              {[110, 146, 182].map((y) => (
                <path
                  key={y}
                  d="M145 0q68 8 131 55M495 0q-68 8-131 55"
                  transform={`translate(0 ${y})`}
                  fill="none"
                  stroke="#163451"
                  strokeWidth="7"
                />
              ))}
            </g>
          ) : entry.category?.slug === "entrepreneuriat" || entry.category?.slug === "culture" ? (
            <g>
              <rect
                width="640"
                height="360"
                fill={entry.category.slug === "culture" ? "#973b27" : "#143549"}
              />
              {[0, 160, 320, 480, 640].map((x) => (
                <g key={x} transform={`translate(${x} 180)`}>
                  <path d="M0 -160 80 0 0 160 -80 0Z" fill="#ec9c35" />
                  <path
                    d="M0 -112 56 0 0 112 -56 0Z"
                    fill="#143549"
                    stroke="#ffedc1"
                    strokeWidth="7"
                  />
                  <path d="M0 -71 34 0 0 71 -34 0Z" fill="#ca522a" />
                  <circle r="14" fill="#ffedc1" />
                  <path d="M80 -180v105m0 150v105" stroke="#ffedc1" strokeWidth="7" />
                </g>
              ))}
            </g>
          ) : (
            <g transform={variant === 1 ? "translate(640 0) scale(-1 1)" : undefined}>
              <circle cx="450" cy="126" r="88" fill={variant === 1 ? "#ffca56" : "#c75130"} />
              <path d="M0 250 Q145 68 343 205 T640 143 V360 H0Z" fill="#db8336" />
              <path d="M0 255 Q118 340 336 230 T640 205 V360 H0Z" fill="#933921" />
              <path d="M0 180 Q145 186 275 275 T640 261 V360 H0Z" fill="#10283b" />
              {[24, 63, 102, 141, 180, 219, 258, 297, 336].map((x) => (
                <path
                  key={x}
                  d="M0 0l14 -14 14 14 -14 14Z"
                  transform={`translate(${x} 315)`}
                  stroke="#f7c35f"
                  strokeWidth="3"
                  fill="none"
                />
              ))}
            </g>
          )}
        </svg>
      )}
    </div>
  );
}
function Byline({ entry, en }: { entry: Entry; en: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
      {entry.category && (
        <span className="font-semibold text-ember-700">{label(entry.category, en)}</span>
      )}
      <time dateTime={entry.date}>
        {new Intl.DateTimeFormat(en ? "en-CA" : "fr-CA", {
          dateStyle: "long",
          timeZone: "America/Toronto",
        }).format(new Date(entry.date))}
      </time>
    </div>
  );
}
export function BlogGrid({ entries, base, en }: { entries: Entry[]; base: string; en: boolean }) {
  return (
    <ul className="mt-10 grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
      {entries.map((item, i) => (
        <li
          key={item.slug}
          className={i === 0 ? "col-span-full border-b border-paper-200 pb-10" : "min-w-0"}
        >
          <a
            href={`${base}/${encodeURIComponent(item.slug)}`}
            className={
              i === 0
                ? "group grid items-center gap-7 lg:grid-cols-[1.2fr_1fr] lg:gap-12"
                : "group grid gap-5"
            }
          >
            <Cover entry={item} priority={i === 0} />
            <div>
              <Byline entry={item} en={en} />
              <h2
                className={
                  i === 0
                    ? "mt-4 text-balance text-3xl group-hover:text-ember-700 sm:text-5xl"
                    : "mt-3 text-balance text-2xl group-hover:text-ember-700"
                }
              >
                {item.title}
              </h2>
              {item.summary && (
                <p
                  className={
                    i === 0 ? "mt-4 text-lg text-muted" : "mt-4 line-clamp-3 text-lg text-muted"
                  }
                >
                  {item.summary}
                </p>
              )}
              <span className="mt-5 inline-flex items-center gap-2 font-medium underline underline-offset-4">
                {en ? "Read article" : "Lire l’article"}
                <ArrowUpRight size={18} aria-hidden="true" />
              </span>
            </div>
          </a>
        </li>
      ))}
    </ul>
  );
}
export function BlogStory({ entry, en, base }: { entry: Entry; en: boolean; base: string }) {
  return (
    <article className="mx-auto max-w-[65rem] px-5 py-10 [overflow-wrap:anywhere] md:px-10 lg:py-16">
      <a
        href={base}
        className="mb-8 inline-flex min-h-11 items-center gap-2 font-medium underline underline-offset-4"
      >
        <ArrowLeft size={18} aria-hidden="true" />
        {en ? "All news" : "Toutes les actualités"}
      </a>
      <Byline entry={entry} en={en} />
      <h1 className="mt-5 text-balance text-4xl text-ink-950 sm:text-6xl">{entry.title}</h1>
      {entry.summary && (
        <p className="mt-6 max-w-prose whitespace-pre-line text-xl leading-relaxed text-muted">
          {entry.summary}
        </p>
      )}
      <div className="my-9">
        <Cover entry={entry} priority />
      </div>
      <div className="mx-auto max-w-[64ch] space-y-6 text-lg leading-relaxed md:text-xl md:leading-relaxed">
        {entry.body?.split(/\r?\n\s*\r?\n/).map((p, i) => (
          <p key={`${i}-${p.slice(0, 16)}`} className="whitespace-pre-wrap">
            {p}
          </p>
        ))}
        {entry.category && (
          <a
            className="flex min-h-11 items-center gap-2 border-t border-paper-200 pt-6 font-medium text-ember-700 underline underline-offset-4"
            href={listing(base, 1, entry.category.slug)}
          >
            {label(entry.category, en)}
            <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        )}
      </div>
    </article>
  );
}
