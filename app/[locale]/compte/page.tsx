import { Submit } from "@/components/account-panel";
import { canEnterStudio } from "@/lib/auth/access";
import { membership, membershipStatus } from "@/lib/auth/membership";
import { createClient } from "@/lib/supabase/server";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { signOut } from "../connexion/actions";

import { MemberEvents } from "@/components/member-events";
import { MemberNotifications } from "@/components/member-notifications";
import { MemberProfile } from "@/components/member-profile";
import { MemberShifts } from "@/components/member-shifts";
import { periods, skills, volunteerCopy } from "@/lib/auth/reviews";
import { notificationPage } from "@/lib/notifications";
import { HandHeart, IdCard } from "lucide-react";
import { saveProfile } from "./profile";
export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    error?: string;
    saved?: string;
    events?: string;
    shifts?: string;
    notifications?: string;
  }>;
};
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
  const en = locale === "en";
  const query = await searchParams;
  const [member, profileResult, volunteer, history, t] = await Promise.all([
    client.from("members").select("status,membership_year").eq("profile_id", user.id).maybeSingle(),
    client
      .from("profiles")
      .select("role,full_name,phone,locale,updated_at")
      .eq("id", user.id)
      .maybeSingle(),
    client
      .from("volunteers")
      .select("status,created_at,skills,availability")
      .eq("profile_id", user.id)
      .maybeSingle(),
    client.rpc("my_volunteer_history"),
    getTranslations({ locale }),
  ]);
  const profile = profileResult.data;
  const app = volunteer.data;
  const v = volunteerCopy(locale);
  const dates = new Intl.DateTimeFormat(en ? "en-CA" : "fr-CA", {
    timeZone: "America/Toronto",
    dateStyle: "medium",
  });
  const status = (value: string) =>
    value === "approved"
      ? v.approved
      : value === "rejected"
        ? v.rejected
        : value === "pending"
          ? v.pending
          : copy.failed;
  const section = "min-w-0 space-y-4 rounded-2xl border border-paper-200 bg-paper-50 p-6";
  const link =
    "inline-flex items-center gap-2 py-2 font-medium text-ember-700 underline underline-offset-4";
  return (
    <article className="mx-auto max-w-xl px-5 py-12 [overflow-wrap:anywhere] md:px-10">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-5">
        <h1 className="text-4xl sm:text-5xl">{t("nav.account")}</h1>
        <div className="flex items-center gap-5">
          {canEnterStudio(profile?.role) && (
            <a className={link} href={`${copy.prefix}/studio`}>
              Studio
            </a>
          )}
          <form action={signOut.bind(null, locale)}>
            <Submit>{t("nav.signOut")}</Submit>
          </form>
        </div>
      </header>
      {query.error === "logout" && <p role="alert">{t("auth.logoutError")}</p>}
      {query.saved === "1" && (
        <output className="mb-5 block border-l-4 border-saffron-500 pl-4">
          {en ? "Profile updated." : "Profil mis à jour."}
        </output>
      )}
      <section className="mb-6 flex flex-wrap items-center justify-between gap-6 rounded-2xl bg-ink-950 p-6 text-paper-50 md:p-9">
        <div className="min-w-0 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-saffron-500">
            {en ? "My profile" : "Mon profil"}
          </p>
          <h2 className="text-3xl">{profile?.full_name || (en ? "Welcome" : "Bienvenue")}</h2>
          <p>{user.email}</p>
          {profile?.phone && <p>{profile.phone}</p>}
        </div>
        {profile?.updated_at ? (
          <MemberProfile
            key={profile.updated_at}
            en={en}
            initial={{
              full_name: profile.full_name ?? "",
              phone: profile.phone ?? "",
              locale: profile.locale ?? locale,
            }}
            save={saveProfile.bind(null, en, profile.updated_at)}
          />
        ) : (
          <p role="alert">{copy.failed}</p>
        )}
      </section>
      <nav
        aria-label={en ? "Account sections" : "Rubriques du compte"}
        className="mb-6 flex flex-wrap gap-x-6 border-b border-paper-200 pb-3 text-sm font-medium"
      >
        {[
          ["membership", en ? "Membership" : "Adhésion"],
          ["volunteering", en ? "Volunteering" : "Bénévolat"],
          ["notifications", "Notifications"],
          ["events", en ? "Registrations" : "Inscriptions"],
        ].map(([id, label]) => (
          <a
            className="py-3 underline underline-offset-4 hover:text-ember-700"
            key={id}
            href={`#${id}`}
          >
            {label}
          </a>
        ))}
      </nav>
      <div className="grid gap-6 md:grid-cols-2">
        <section id="membership" className={section}>
          <h2 className="flex items-center gap-3 text-3xl">
            <IdCard aria-hidden="true" className="text-ember-700" />
            {en ? "Membership" : "Adhésion"}
          </h2>
          {member.error ? (
            <p role="alert">{copy.failed}</p>
          ) : member.data ? (
            <>
              <p>
                {member.data.status === "rejected"
                  ? en
                    ? "Your membership application was declined."
                    : "Votre demande d’adhésion a été refusée."
                  : membershipStatus(locale, member.data.status)}
              </p>
              {member.data.membership_year && (
                <p className="text-sm text-muted">
                  {en ? "Membership year" : "Année d’adhésion"} · {member.data.membership_year}
                </p>
              )}
              <a href={`${copy.prefix}/contact`} className={link}>
                {en ? "Contact CCTC" : "Joindre le CCTC"}
              </a>
            </>
          ) : (
            <>
              <p>{copy.notice}</p>
              <a className={link} href={`${copy.prefix}/devenir-membre/adhesion`}>
                {copy.apply}
              </a>
            </>
          )}
        </section>
        <section id="volunteering" className={section}>
          <h2 className="flex items-center gap-3 text-3xl">
            <HandHeart aria-hidden="true" className="text-ember-700" />
            {en ? "Volunteering" : "Bénévolat"}
          </h2>
          {volunteer.error ? (
            <p role="alert">{copy.failed}</p>
          ) : app ? (
            <>
              <p>{status(app.status)}</p>
              <ul className="flex flex-wrap gap-2">
                {[
                  ...skills.filter((k) => Array.isArray(app.skills) && app.skills.includes(k)),
                  ...periods.filter((k) => app.availability?.period === k),
                ].map((k) => (
                  <li key={k} className="rounded-full bg-paper-200 px-3 py-1 text-sm">
                    {v.labels[k]}
                  </li>
                ))}
              </ul>
              <details>
                <summary className="cursor-pointer py-2 font-medium underline underline-offset-4">
                  {en ? "Application history" : "Historique de la demande"}
                </summary>
                {history.error && <p role="alert">{copy.failed}</p>}
                <ol className="space-y-3 border-l-2 border-saffron-500 pl-4 text-sm">
                  {history.data?.map((item: { changed_at: string; status: string }) => (
                    <li key={item.changed_at + item.status}>
                      <time dateTime={item.changed_at}>
                        {dates.format(new Date(item.changed_at))}
                      </time>{" "}
                      · {status(item.status)}
                    </li>
                  ))}
                  <li>
                    <time dateTime={app.created_at}>{dates.format(new Date(app.created_at))}</time>{" "}
                    · {en ? "Application submitted" : "Demande envoyée"}
                  </li>
                </ol>
              </details>
            </>
          ) : (
            <a className={link} href={`${copy.prefix}/devenir-benevole`}>
              {v.title}
            </a>
          )}
        </section>
      </div>
      <MemberNotifications
        locale={locale}
        userId={user.id}
        page={notificationPage(query.notifications)}
        readFailed={query.error === "notification"}
      />
      <MemberShifts
        locale={locale}
        userId={user.id}
        page={query.shifts && /^[1-9]\d{0,4}$/.test(query.shifts) ? Number(query.shifts) : 1}
      />
      <MemberEvents
        locale={locale}
        userId={user.id}
        page={query.events && /^[1-9]\d{0,4}$/.test(query.events) ? Number(query.events) : 1}
      />
      <nav
        aria-label={en ? "Community services" : "Services communautaires"}
        className="flex flex-wrap gap-x-8 border-t border-paper-200 pt-5"
      >
        <a className={link} href={`${copy.prefix}/inscription-evenement`}>
          {en ? "Register for an event" : "S’inscrire à un événement"}
        </a>
        <a className={link} href={`${copy.prefix}/demande-service`}>
          {en ? "Request a service" : "Demander un service"}
        </a>
      </nav>
    </article>
  );
}
