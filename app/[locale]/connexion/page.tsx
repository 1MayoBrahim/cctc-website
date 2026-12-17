import { AccountPanel, Submit } from "@/components/account-panel";
import { membership } from "@/lib/auth/membership";
import { getTranslations } from "next-intl/server";
import { signIn } from "./actions";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ error?: string; updated?: string; returnTo?: string; slug?: string }>;
};
export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "nav" });
  return { title: t("signIn"), robots: { index: false, follow: false }, alternates: null };
}
export default async function Login({ params, searchParams }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  const copy = membership(locale);
  const { returnTo, slug } = await searchParams;
  const invalid = (await searchParams).error === "invalid";
  const field = "block mt-2 w-full rounded-md border border-fog-700 bg-white px-3 py-3";
  return (
    <AccountPanel title={t("nav.signIn")}>
      <form action={signIn.bind(null, locale)} className="space-y-6">
        <input type="hidden" name="returnTo" value={returnTo ?? ""} />
        <input type="hidden" name="slug" value={slug ?? ""} />
        <p>{t("auth.intro")}</p>
        {(await searchParams).updated === "1" && <output>{copy.saved}</output>}
        {invalid && (
          <p role="alert" className="font-medium text-ember-700">
            {t("auth.invalid")}
          </p>
        )}
        <label className="block">
          {t("auth.email")}
          <input
            name="email"
            type="email"
            autoComplete="username"
            required
            maxLength={254}
            className={field}
          />
        </label>
        <label className="block">
          {t("auth.password")}
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            required
            maxLength={1024}
            className={field}
          />
        </label>
        <Submit>{t("nav.signIn")}</Submit>
      </form>
      <div className="mt-7 flex flex-wrap gap-5 underline">
        <a href={`${copy.prefix}/mot-de-passe`}>{copy.recover}</a>
        <a href={`${copy.prefix}/inscription`}>{copy.register}</a>
      </div>
    </AccountPanel>
  );
}
