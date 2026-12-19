import { ActionLink } from "@/components/action-link";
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
  return (
    <article className="mx-auto max-w-xl px-5 py-12 md:px-10 lg:py-20">
      <nav
        aria-label={copy.navigation}
        className="mb-12 flex flex-wrap gap-x-7 gap-y-2 border-b border-paper-200 pb-4 text-sm font-medium"
      >
        {(Object.keys(paths) as Topic[]).map((key) => (
          <a
            key={key}
            href={`${prefix}${paths[key]}`}
            aria-current={topic === key ? "page" : undefined}
            className="py-2 underline-offset-8 hover:underline aria-[current=page]:text-ember-700 aria-[current=page]:underline"
          >
            {copy[key].title}
          </a>
        ))}
      </nav>
      <div
        className={topic === "overview" ? "grid items-center gap-10 md:grid-cols-[1fr_18rem]" : ""}
      >
        <div>
          <h1 className="text-balance text-4xl text-ink-950 sm:text-6xl lg:text-7xl">
            {page.title}
          </h1>
          <p className="mt-7 max-w-[55ch] text-xl text-muted md:text-2xl">{page.lead}</p>
        </div>
        {topic === "overview" && <Community />}
      </div>
      {topic === "board" && <BoardRoster locale={locale} />}
      <div className="my-12 grid gap-10 md:grid-cols-2 md:gap-14">
        {page.sections.map(({ title, body }) => (
          <section key={title} className="border-t-2 border-saffron-500 pt-6">
            <h2 className="text-3xl text-ink-950">{title}</h2>
            <p className="mt-4 text-lg">{body}</p>
          </section>
        ))}
      </div>
      {topic === "board" ? (
        <ActionLink href={`mailto:${email}?subject=${encodeURIComponent(copy.subject)}`}>
          {copy.write}
          <Mail aria-hidden="true" size={20} />
        </ActionLink>
      ) : (
        <ActionLink href={`${prefix}/services`}>
          {t("home.heroServices")}
          <ArrowUpRight aria-hidden="true" size={20} />
        </ActionLink>
      )}
    </article>
  );
}
