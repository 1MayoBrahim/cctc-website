import en from "@/messages/about-en.json";
import fr from "@/messages/about-fr.json";
import { ArrowUpRight, Mail } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { BoardRoster } from "./board-roster";
import { Community } from "./community";

const paths = {
  overview: "/qui-sommes-nous",
  history: "/qui-sommes-nous/histoire",
  mission: "/qui-sommes-nous/mission",
  board: "/qui-sommes-nous/conseil-administration",
};
type Topic = keyof typeof paths;
export type AboutProps = { params: Promise<{ locale: string }> };

export async function aboutMetadata({ params }: AboutProps, topic: Topic): Promise<Metadata> {
  const { locale } = await params;
  const page = (locale === "en" ? en : fr)[topic];
  const languages = { fr: paths[topic], en: `/en${paths[topic]}` };
  return {
    title: page.title,
    description: page.lead,
    alternates: { canonical: locale === "en" ? languages.en : languages.fr, languages },
  };
}

export async function AboutPage({ params, topic }: AboutProps & { topic: Topic }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const copy = locale === "en" ? en : fr;
  const prefix = locale === "en" ? "/en" : "";
  const page = copy[topic];
  const t = await getTranslations();
  const email = t.raw("footer.email") as string;
  const english = locale === "en";

  const eyebrow: Record<Topic, string> = {
    overview: english ? "About CCTC" : "À propos du CCTC",
    mission: english ? "Our mission" : "Notre mission",
    history: english ? "Our history" : "Notre histoire",
    board: english ? "Governance" : "Gouvernance",
  };

  return (
    <article>
      <section
        aria-labelledby="about-title"
        className="relative isolate w-full overflow-hidden bg-royal-900 text-paper-50"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(60% 55% at 12% 18%, rgba(254,203,46,0.14), transparent 70%), radial-gradient(55% 55% at 92% 88%, rgba(230,54,40,0.12), transparent 70%)",
          }}
        />
        <div className="relative mx-auto max-w-[1200px] px-6 pt-20 pb-20 sm:px-10 md:pt-28 md:pb-28 lg:px-20 lg:pt-32 lg:pb-32">
          <p
            className="font-body text-saffron-300"
            style={{ fontSize: "clamp(0.95rem, 0.9rem + 0.2vw, 1.05rem)" }}
          >
            {eyebrow[topic]}
          </p>
          <h1
            id="about-title"
            className="mt-8 max-w-[18ch] font-display text-paper-50 [overflow-wrap:break-word] [word-break:normal] [hyphens:none]"
            style={{
              fontSize: "clamp(2.5rem, 1.4rem + 4.5vw, 6rem)",
              lineHeight: 0.98,
              letterSpacing: "-0.03em",
            }}
          >
            {page.title}
          </h1>
          <p
            className="mt-8 max-w-[58ch] font-body text-paper-300"
            style={{
              fontSize: "clamp(1.05rem, 0.95rem + 0.5vw, 1.35rem)",
              lineHeight: 1.55,
            }}
          >
            {page.lead}
          </p>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 flex h-1"
        >
          <span className="flex-1 bg-royal-500" />
          <span className="flex-1 bg-saffron-500" />
          <span className="flex-1 bg-ember-500" />
        </div>
      </section>

      <nav
        aria-label={copy.navigation}
        className="relative bg-paper-50 border-b border-ink-950/10"
      >
        <div className="mx-auto max-w-[1200px] px-6 sm:px-10 lg:px-20">
          <ul className="flex flex-wrap gap-x-8 gap-y-2 py-4 text-sm font-medium">
            {(Object.keys(paths) as Topic[]).map((key) => {
              const current = topic === key;
              return (
                <li key={key} className="relative">
                  <a
                    href={`${prefix}${paths[key]}`}
                    aria-current={current ? "page" : undefined}
                    className={`inline-flex py-3 transition ${
                      current ? "text-ink-950" : "text-fog-700 hover:text-ink-950"
                    }`}
                  >
                    {copy[key].title}
                  </a>
                  {current && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-px h-[2px] bg-ember-600"
                    />
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {topic === "overview" && (
        <section
          aria-hidden="true"
          className="relative bg-paper-100"
          style={{
            paddingTop: "var(--space-section-md)",
            paddingBottom: "var(--space-section-sm)",
          }}
        >
          <div className="mx-auto max-w-[1200px] px-6 sm:px-10 lg:px-20">
            <div className="mx-auto max-w-[26rem] text-ink-950 md:max-w-[30rem]">
              <Community />
            </div>
          </div>
        </section>
      )}

      {topic === "board" && (
        <section
          className="relative bg-paper-50"
          style={{
            paddingTop: "var(--space-section-md)",
            paddingBottom: "var(--space-section-sm)",
          }}
        >
          <div className="mx-auto max-w-[1200px] px-6 sm:px-10 lg:px-20">
            <BoardRoster locale={locale} />
          </div>
        </section>
      )}

      <section
        aria-labelledby="about-sections-title"
        className="relative bg-paper-100 text-ink-950"
        style={{
          paddingTop: "var(--space-section-md)",
          paddingBottom: "var(--space-section-lg)",
        }}
      >
        <div className="mx-auto max-w-[1200px] px-6 sm:px-10 lg:px-20">
          <p
            id="about-sections-title"
            className="font-body text-ember-700"
            style={{ fontSize: "clamp(0.95rem, 0.9rem + 0.2vw, 1.05rem)" }}
          >
            {english ? "In detail" : "Pour aller plus loin"}
          </p>
          <ol className="mt-10 flex flex-col divide-y divide-ink-950/10 border-t border-ink-950/15">
            {page.sections.map(({ title, body }, idx) => (
              <li
                key={title}
                className="grid gap-x-10 gap-y-5 py-10 md:grid-cols-[6rem_minmax(0,1fr)] md:gap-x-14 md:py-14 lg:grid-cols-[7rem_minmax(0,1fr)] lg:gap-x-20"
              >
                <span
                  className="font-display text-ember-600"
                  style={{
                    fontSize: "clamp(1.6rem, 1rem + 1.6vw, 2.5rem)",
                    lineHeight: 1,
                    letterSpacing: "-0.02em",
                  }}
                  aria-hidden="true"
                >
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <div>
                  <h2
                    className="font-display text-ink-950"
                    style={{
                      fontSize: "clamp(1.75rem, 1.15rem + 2vw, 2.75rem)",
                      lineHeight: 1.08,
                      letterSpacing: "-0.025em",
                    }}
                  >
                    {title}
                  </h2>
                  <p
                    className="mt-5 max-w-[62ch] text-fog-700"
                    style={{
                      fontSize: "clamp(1.05rem, 0.95rem + 0.3vw, 1.2rem)",
                      lineHeight: 1.6,
                    }}
                  >
                    {body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        className="relative bg-paper-50 text-ink-950"
        style={{
          paddingTop: "var(--space-section-sm)",
          paddingBottom: "var(--space-section-md)",
        }}
      >
        <div className="mx-auto max-w-[1200px] px-6 sm:px-10 lg:px-20">
          <div className="flex flex-col gap-6 border-t border-ink-950/15 pt-10 md:flex-row md:items-end md:justify-between md:gap-10">
            <p
              className="max-w-[26ch] font-display text-ink-950"
              style={{
                fontSize: "clamp(1.5rem, 1rem + 1.6vw, 2.5rem)",
                lineHeight: 1.08,
                letterSpacing: "-0.025em",
              }}
            >
              {topic === "board" ? copy.write : t("home.heroServices")}
            </p>
            {topic === "board" ? (
              <a
                href={`mailto:${email}?subject=${encodeURIComponent(copy.subject)}`}
                className="group inline-flex items-center justify-center gap-2 self-start whitespace-nowrap bg-ember-600 px-6 py-3.5 text-sm font-semibold text-paper-50 transition hover:bg-ember-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember-600 md:self-end"
              >
                <span>{copy.write}</span>
                <Mail aria-hidden="true" size={18} />
              </a>
            ) : (
              <a
                href={`${prefix}/services`}
                className="group inline-flex items-center justify-center gap-2 self-start whitespace-nowrap bg-ember-600 px-6 py-3.5 text-sm font-semibold text-paper-50 transition hover:bg-ember-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember-600 md:self-end"
              >
                <span>{t("home.heroServices")}</span>
                <ArrowUpRight
                  aria-hidden="true"
                  size={18}
                  className="transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
                />
              </a>
            )}
          </div>
        </div>
      </section>
    </article>
  );
}
