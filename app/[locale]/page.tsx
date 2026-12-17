import { ActionLink } from "@/components/action-link";
import { Community } from "@/components/community";
import { ServiceIndex } from "@/components/service-index";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const href = locale === "en" ? "/en/services" : "/services";
  return (
    <>
      <article className="mx-auto grid max-w-xl items-center gap-12 px-5 py-14 md:px-10 lg:grid-cols-[1.25fr_1fr] lg:py-20">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-ember-700">
            {t("home.heroEyebrow")}
          </p>
          <h1 className="mt-6 text-balance text-4xl text-ink-950 sm:text-6xl lg:text-[clamp(3.2rem,5vw,4.5rem)]">
            {t("home.heroTitle")}
          </h1>
          <p className="mt-6 max-w-[46ch] text-lg text-muted md:text-xl">{t("home.heroLead")}</p>
          <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3">
            <ActionLink href={href}>
              {t("home.heroServices")}
              <ArrowUpRight aria-hidden="true" size={20} />
            </ActionLink>
            <a
              href="#contact"
              className="inline-flex items-center gap-2 py-3 font-medium underline-offset-4 hover:underline"
            >
              {t("directory.contact")}
              <ArrowDown size={18} aria-hidden="true" />
            </a>
          </div>
        </div>
        <Community />
      </article>
      <ServiceIndex href={href} />
    </>
  );
}
