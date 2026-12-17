import { AccountPanel, Submit } from "@/components/account-panel";
import { type Props, field } from "@/components/enrollment";
import { apply } from "@/lib/auth/enrollment-actions";
import { membership, membershipStatus } from "@/lib/auth/membership";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: Props) {
  return {
    title: membership((await params).locale).apply,
    robots: { index: false, follow: false },
    alternates: null,
  };
}
export default async function Apply({ params, searchParams }: Props) {
  const { locale } = await params;
  const t = membership(locale);
  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) redirect(`${t.prefix}/connexion`);
  const { data, error } = await client
    .from("members")
    .select("status")
    .eq("profile_id", user.id)
    .maybeSingle();
  return (
    <AccountPanel title={t.apply}>
      {error ? (
        <p role="alert">{t.failed}</p>
      ) : data ? (
        <p>{membershipStatus(locale, data.status)}</p>
      ) : (
        <form action={apply.bind(null, locale)} className="space-y-6">
          <p>{t.notice}</p>
          {(await searchParams).error && (
            <p role="alert" className="text-ember-700">
              {t.failed}
            </p>
          )}
          <label className="block">
            {t.name}
            <input name="name" autoComplete="name" required maxLength={120} className={field} />
          </label>
          <label className="flex gap-3">
            <input type="checkbox" required name="consent" className="mt-1 size-5 shrink-0" />
            {t.consent}
          </label>
          <Submit>{t.send}</Submit>
        </form>
      )}
    </AccountPanel>
  );
}
