import { AccountPanel, Submit } from "@/components/account-panel";
import { canEnterStudio } from "@/lib/auth/access";
import { membership, membershipStatus } from "@/lib/auth/membership";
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
  const copy = membership(locale);
  const { data, error } = await client
    .from("members")
    .select("status")
    .eq("profile_id", user.id)
    .maybeSingle();
  const { data: profile } = await client
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  const t = await getTranslations({ locale });
  return (
    <AccountPanel title={t("nav.account")}>
      <p className="text-muted">{t("auth.email")}</p>
      <p className="mb-8 break-all text-xl">{user.email}</p>
      {(await searchParams).error === "logout" && <p role="alert">{t("auth.logoutError")}</p>}
      <div className="mb-8">
        {error ? (
          <p role="alert">{copy.failed}</p>
        ) : data ? (
          <p>{membershipStatus(locale, data.status)}</p>
        ) : (
          <a className="underline" href={`${copy.prefix}/devenir-membre/adhesion`}>
            {copy.apply}
          </a>
        )}
      </div>
      <div className="mb-8 flex flex-wrap gap-6 underline">
        <a href={`${copy.prefix}/devenir-benevole`}>{t("nav.volunteer")}</a>
        <a href={`${copy.prefix}/inscription-evenement`}>{t("nav.events")}</a>
        <a href={`${copy.prefix}/demande-service`}>{t("nav.services")}</a>
        {canEnterStudio(profile?.role) && <a href={`${copy.prefix}/studio`}>Studio</a>}
      </div>
      <form action={signOut.bind(null, locale)}>
        <Submit>{t("nav.signOut")}</Submit>
      </form>
    </AccountPanel>
  );
}
