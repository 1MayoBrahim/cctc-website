import { AccountPanel, Submit } from "@/components/account-panel";
import { membership } from "@/lib/auth/membership";
import { periods, skills, volunteer, volunteerCopy } from "@/lib/auth/reviews";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ error?: string }> };
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: Props) {
  return {
    title: volunteerCopy((await params).locale).title,
    alternates: {
      canonical: `${membership((await params).locale).prefix}/devenir-benevole`,
      languages: { fr: "/devenir-benevole", en: "/en/devenir-benevole" },
    },
  };
}
async function apply(locale: string, form: FormData) {
  "use server";
  const { prefix } = membership(locale);
  const path = `${prefix}/devenir-benevole`;
  const parsed = volunteer.safeParse({
    period: form.get("period"),
    skills: form.getAll("skills"),
    consent: form.get("consent"),
  });
  if (!parsed.success) redirect(`${path}?error=1`);
  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user?.email_confirmed_at) redirect(`${prefix}/connexion`);
  const { error } = await client.rpc("apply_to_volunteer", {
    chosen_skills: parsed.data.skills,
    chosen_period: parsed.data.period,
    consent_given: true,
  });
  redirect(error ? `${path}?error=1` : path);
}
export default async function Volunteer({ params, searchParams }: Props) {
  const { locale } = await params;
  const t = volunteerCopy(locale);
  const m = membership(locale);
  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user)
    return (
      <AccountPanel title={t.title}>
        <p>
          {locale === "en"
            ? "Sign in or create an account to choose activities and share your availability."
            : "Connectez-vous ou créez un compte pour choisir vos activités et indiquer vos disponibilités."}
        </p>
        <div className="mt-6 flex flex-wrap gap-6 underline">
          <a href={`${m.prefix}/connexion`}>{m.login}</a>
          <a href={`${m.prefix}/inscription`}>{m.register}</a>
        </div>
      </AccountPanel>
    );
  const { data, error } = await client
    .from("volunteers")
    .select("status")
    .eq("profile_id", user.id)
    .maybeSingle();
  return (
    <AccountPanel title={t.title}>
      {error ? (
        <p role="alert">{m.failed}</p>
      ) : data ? (
        <p aria-live="polite">
          {data.status === "approved"
            ? t.approved
            : data.status === "rejected"
              ? t.rejected
              : data.status === "pending"
                ? t.pending
                : locale === "en"
                  ? "Contact CCTC for details."
                  : "Contactez le CCTC pour en savoir plus."}
        </p>
      ) : (
        <form action={apply.bind(null, locale)} className="space-y-6">
          {(await searchParams).error && (
            <p role="alert">
              {m.failed} {t.skill}
            </p>
          )}
          <fieldset>
            <legend className="mb-2 font-semibold">{t.skill}</legend>
            {skills.map((key) => (
              <label key={key} className="flex items-center gap-3 py-2">
                <input type="checkbox" name="skills" value={key} className="size-5" />
                {t.labels[key]}
              </label>
            ))}
          </fieldset>
          <label className="block">
            {t.period}
            <select
              className="mt-2 block w-full rounded-lg border p-3"
              name="period"
              required
              defaultValue=""
            >
              <option disabled value="">
                —
              </option>
              {periods.map((key) => (
                <option key={key} value={key}>
                  {t.labels[key]}
                </option>
              ))}
            </select>
          </label>
          <label className="flex gap-3">
            <input type="checkbox" required name="consent" className="mt-1 size-5 shrink-0" />
            {t.consent}
          </label>
          <Submit>{m.send}</Submit>
        </form>
      )}
    </AccountPanel>
  );
}
