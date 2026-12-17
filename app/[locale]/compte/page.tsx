import { AccountPanel, Submit } from "@/components/account-panel";
import { createClient } from "@/lib/supabase/server";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { signOut } from "../connexion/actions";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ error?: string }> };
export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "nav" });
  return { title: t("account"), robots: { index: false, follow: false }, alternates: null };
}
export default async function Account({ params, searchParams }: Props) {
  const { locale } = await params;
  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) redirect(locale === "en" ? "/en/connexion" : "/connexion");
  const t = await getTranslations({ locale });
  return (
    <AccountPanel title={t("nav.account")}>
      <p className="text-muted">{t("auth.email")}</p>
      <p className="mb-8 break-all text-xl">{user.email}</p>
      {(await searchParams).error === "logout" && <p role="alert">{t("auth.logoutError")}</p>}
      <form action={signOut.bind(null, locale)}>
        <Submit>{t("nav.signOut")}</Submit>
      </form>
    </AccountPanel>
  );
}
