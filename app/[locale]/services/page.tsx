import { ArrowDown } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";

type Props = { params: Promise<{ locale: string }> };
const services = [
  "law",
  "arrival",
  "family",
  "work",
  "wellness",
  "youth",
  "women",
  "seniors",
  "dialogue",
  "culture",
] as const;

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "directory" });
  const languages = { fr: "/services", en: "/en/services" };
  return {
    title: t("title"),
    description: t("lead"),
    alternates: { canonical: locale === "en" ? languages.en : languages.fr, languages },
  };
}

export default async function Services({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("directory");
  return (
    <article className="mx-auto max-w-xl px-5 py-14 md:px-10 lg:py-20">
      <h1 className="text-4xl text-ink-950 sm:text-6xl lg:text-7xl">{t("title")}</h1>
      <div className="mt-7 grid items-start gap-6 lg:grid-cols-2">
        <p className="text-xl">{t("lead")}</p>
        <p className="border-l-4 border-saffron-500 pl-5 text-muted">{t("limits")}</p>
      </div>
      <a
        href="#contact"
        className="mt-7 inline-flex items-center gap-3 rounded-full bg-ember-700 px-6 py-3 font-medium text-paper-50 hover:bg-ink-950"
      >
        {t("contact")}
        <ArrowDown size={18} aria-hidden="true" />
      </a>
      <ul className="mt-12 grid gap-x-14 md:grid-cols-2">
        {services.map((key, index) => (
          <li key={key} className="flex gap-4 border-t border-paper-200 py-8">
            <span aria-hidden="true" className="mt-1 font-mono text-sm text-ember-700">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div>
              <h2 className="text-2xl text-ink-950 md:text-3xl">{t(`${key}.title`)}</h2>
              <p className="mt-3 text-muted">{t(`${key}.description`)}</p>
            </div>
          </li>
        ))}
      </ul>
    </article>
  );
}
