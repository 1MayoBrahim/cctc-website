import { outreach } from "@/lib/outreach/copy";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ContactForm, NewsletterForms } from "./outreach-forms";
export type Props = { params: Promise<{ locale: string }> };
export async function metadataFor({ params }: Props, newsletter: boolean) {
  const { locale } = await params;
  const t = outreach(locale);
  const path = newsletter ? "/infolettre" : "/contact";
  return {
    title: newsletter ? t.newsletter : t.contact,
    description: newsletter ? t.intro : t.lead,
    alternates: {
      canonical: locale === "en" ? `/en${path}` : path,
      languages: { fr: path, en: `/en${path}` },
    },
  };
}
export async function OutreachPage({ params, newsletter }: Props & { newsletter: boolean }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = outreach(locale);
  const footer = await getTranslations("footer");
  const email = footer.raw("email") as string;
  return (
    <article className="mx-auto grid max-w-xl items-start gap-10 px-5 py-14 md:px-10 lg:grid-cols-[1fr_1.25fr] lg:gap-16 lg:py-20">
      <div>
        <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.12em] text-ember-700 before:h-0.5 before:w-8 before:shrink-0 before:bg-ember-600">
          {newsletter
            ? locale === "en"
              ? "Stay in touch"
              : "Rester en contact"
            : locale === "en"
              ? "Reach us"
              : "Nous joindre"}
        </p>
        <h1 className="mt-4 text-balance text-5xl text-ink-950 lg:text-6xl">
          {newsletter ? t.newsletter : t.contact}
        </h1>
        <p className="mt-6 max-w-[40ch] text-xl text-muted">{newsletter ? t.intro : t.lead}</p>
        <address className="mt-8 flex flex-col items-start gap-3 border-l-4 border-saffron-500 pl-5 not-italic">
          <a className="underline" href={`mailto:${email}`}>
            {email}
          </a>
          <a className="underline" href="tel:+15145725566">
            {footer("phone")}
          </a>
          <span>{footer("address")}</span>
        </address>
      </div>
      <div className="rounded-2xl border border-paper-200 bg-paper-50 p-5 md:p-9">
        {newsletter ? <NewsletterForms locale={locale} /> : <ContactForm locale={locale} />}
      </div>
    </article>
  );
}
