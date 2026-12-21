import { ActionLink } from "@/components/action-link";
import { services } from "@/components/service-index";
import { ArrowRight } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";

type Props = { params: Promise<{ locale: string }> };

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
      <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.12em] text-ember-700 before:h-0.5 before:w-8 before:shrink-0 before:bg-ember-600">
        {t("eyebrow")}
      </p>
      <h1 className="mt-4 text-balance text-4xl text-ink-950 sm:text-6xl lg:text-7xl">
        {t("title")}
      </h1>
      <div className="mt-7 grid items-start gap-6 lg:grid-cols-2">
        <p className="text-xl">{t("lead")}</p>
        <p className="border-l-4 border-saffron-500 pl-5 text-muted">{t("limits")}</p>
      </div>
      <div className="mt-7 flex flex-wrap items-center gap-5">
        <ActionLink href={locale === "en" ? "/en/demande-service" : "/demande-service"}>
          {locale === "en" ? "Request a service" : "Demander un service"}
        </ActionLink>
        <a
          className="inline-flex items-center gap-2 py-3 font-medium hover:underline underline-offset-4"
          href={locale === "en" ? "/en/contact" : "/contact"}
        >
          {t("contact")}
          <ArrowRight size={18} aria-hidden="true" />
        </a>
      </div>
      <ul className="mt-12 grid gap-x-14 md:grid-cols-2">
        {services.map(({ key }, index) => (
          <li
            key={key}
            id={key}
            tabIndex={-1}
            className="flex scroll-mt-8 gap-4 border-t border-paper-200 py-8 target:border-ember-700 target:bg-paper-50 target:px-4"
          >
            <span
              aria-hidden="true"
              className="mt-1 shrink-0 whitespace-nowrap font-mono text-sm text-ember-700"
            >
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
