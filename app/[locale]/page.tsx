import { getTranslations, setRequestLocale } from "next-intl/server";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("home");

  return (
    <article className="mx-auto max-w-[var(--container-xl)] px-6 py-24 md:py-32">
      <p className="text-sm uppercase tracking-[0.18em] text-[color:var(--color-ember-600)]">
        {t("heroEyebrow")}
      </p>
      <h1 className="mt-4 text-4xl font-medium md:text-6xl lg:text-7xl">
        {t("heroTitle")}
      </h1>
      <p className="mt-6 max-w-[48ch] text-lg text-[color:var(--color-muted)] md:text-xl">
        {t("heroLead")}
      </p>
      <div className="mt-10 flex flex-wrap gap-4">
        <a
          href="/faire-un-don"
          className="inline-flex items-center justify-center rounded-md bg-[color:var(--color-ember-600)] px-6 py-3 text-base font-medium text-[color:var(--color-paper-50)] transition hover:bg-[color:var(--color-ember-700)]"
        >
          {t("heroDonate")}
        </a>
        <a
          href="/services"
          className="inline-flex items-center justify-center rounded-md border border-[color:var(--color-ink-900)] px-6 py-3 text-base font-medium text-[color:var(--color-ink-900)] transition hover:bg-[color:var(--color-ink-900)] hover:text-[color:var(--color-paper-50)]"
        >
          {t("heroServices")}
        </a>
      </div>
      <p className="mt-16 text-sm text-[color:var(--color-muted)]">
        Phase 2 scaffold — the homepage proper is built in Phase 4.
      </p>
    </article>
  );
}
