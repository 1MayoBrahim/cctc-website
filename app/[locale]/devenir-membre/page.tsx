import { ActionLink } from "@/components/action-link";
import { membership } from "@/lib/auth/membership";
import { setRequestLocale } from "next-intl/server";
type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props) {
  const t = membership((await params).locale);
  return {
    title: t.join,
    description: t.intro,
    alternates: {
      canonical: `${t.prefix}/devenir-membre`,
      languages: { fr: "/devenir-membre", en: "/en/devenir-membre" },
    },
  };
}
export default async function Join({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = membership(locale);
  return (
    <article className="mx-auto max-w-xl px-5 py-16 md:px-10 md:py-24">
      <h1 className="text-5xl text-ink-950 md:text-7xl">{t.join}</h1>
      <p className="mt-6 max-w-[50ch] text-xl">{t.intro}</p>
      <div className="mt-9 flex flex-wrap items-center gap-6">
        <ActionLink href={`${t.prefix}/devenir-membre/adhesion`}>{t.apply}</ActionLink>
        <a className="underline" href={`${t.prefix}/inscription`}>
          {t.register}
        </a>
        <a className="underline" href={`${t.prefix}/connexion`}>
          {t.login}
        </a>
      </div>
      <p className="mt-12 max-w-prose border-l-4 border-saffron-500 pl-5 text-muted">{t.notice}</p>
    </article>
  );
}
