import { canEnterStudio } from "@/lib/auth/access";
import { membership } from "@/lib/auth/membership";
import { decision, periods, skills, volunteerCopy } from "@/lib/auth/reviews";
import { createClient } from "@/lib/supabase/server";
import { notFound, redirect } from "next/navigation";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Studio",
  robots: { index: false, follow: false },
  alternates: null,
};

async function reviewer() {
  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) notFound();
  const { data } = await client.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (!canEnterStudio(data?.role)) notFound();
  return { client, user, admin: data?.role === "admin" || data?.role === "super_admin" };
}

async function review(locale: string, kindValue: string, idValue: string, decisionValue: string) {
  "use server";
  const { client, user, admin } = await reviewer();
  const path = `${membership(locale).prefix}/studio`;
  const fail = `${path}?error=1`;
  const input = decision.safeParse({
    kind: kindValue,
    id: idValue,
    action: decisionValue,
  });
  if (!input.success) redirect(fail);
  const { kind, id, action } = input.data;
  if (kind === "contact_requests" && !admin) notFound();
  const { error } =
    kind === "volunteers"
      ? await client.rpc("review_volunteer", {
          application_id: id,
          decision: action === "approve" ? "approved" : "rejected",
          checked_at: null,
        })
      : kind === "members"
        ? await client
            .from(kind)
            .update({ status: action === "approve" ? "active" : "rejected" })
            .eq("id", id)
            .neq("profile_id", user.id)
            .eq("status", "pending")
            .select("id")
            .single()
        : await client
            .from(kind)
            .update({ status: action === "close" ? "closed" : "new" })
            .eq("id", id)
            .eq("status", action === "close" ? "new" : "closed")
            .select("id")
            .single();
  redirect(error ? fail : action === "reopen" ? `${path}?closed=1&saved=1` : `${path}?saved=1`);
}

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ error?: string; closed?: string; saved?: string }>;
};
export default async function Studio({ params, searchParams }: Props) {
  const { locale } = await params;
  const en = locale === "en";
  const { error, closed, saved } = await searchParams;
  const { client, user, admin } = await reviewer();
  const m = membership(locale);
  const v = volunteerCopy(locale);
  const { data: members, error: membersError } = await client
    .from("members")
    .select("id,created_at,membership_year,profiles(email,full_name)")
    .eq("status", "pending")
    .neq("profile_id", user.id)
    .order("created_at")
    .limit(25);
  const { data: volunteers, error: volunteersError } = await client
    .from("volunteers")
    .select("id,created_at,skills,availability,profiles(email,full_name)")
    .eq("status", "pending")
    .neq("profile_id", user.id)
    .order("created_at")
    .limit(25);
  const inbox = admin
    ? await client
        .from("contact_requests")
        .select("id,created_at,kind,full_name,email,message")
        .eq("status", closed ? "closed" : "new")
        .order("created_at", { ascending: !closed })
        .limit(25)
    : null;
  const empty = en ? "No requests." : "Aucune demande.";
  const controls = (kind: string, id: string) => (
    <div className="mt-5 flex flex-wrap gap-4">
      <form
        action={review.bind(
          null,
          locale,
          kind,
          id,
          kind === "contact_requests" ? (closed ? "reopen" : "close") : "approve",
        )}
      >
        <button className="rounded-full bg-ink-950 px-5 py-3 text-paper-50" type="submit">
          {kind === "contact_requests"
            ? closed
              ? en
                ? "Reopen"
                : "Rouvrir"
              : en
                ? "Close request"
                : "Clore la demande"
            : en
              ? "Approve"
              : "Accepter"}
        </button>
      </form>
      {kind !== "contact_requests" && (
        <form action={review.bind(null, locale, kind, id, "reject")}>
          <button type="submit" className="px-4 py-3 text-ember-700 underline">
            {en ? "Decline" : "Refuser"}
          </button>
        </form>
      )}
    </div>
  );
  const date = (value: string) =>
    new Date(value).toLocaleDateString(en ? "en-CA" : "fr-CA", { timeZone: "America/Toronto" });
  return (
    <article className="mx-auto max-w-xl [overflow-wrap:anywhere] space-y-10 px-5 py-12 md:px-10">
      <h1 className="text-5xl">Studio</h1>
      <nav className="flex flex-wrap gap-6 underline">
        <a href={`${m.prefix}/studio/suivi`}>
          {en ? "Requests and registrations" : "Demandes et inscriptions"}
        </a>
        <a href={`${m.prefix}/studio/contenu`}>
          {en ? "News and events" : "Nouvelles et activit\u00e9s"}
        </a>
        <a href={`${m.prefix}/studio/services`}>
          {en ? "Services and pages" : "Services et pages"}
        </a>
      </nav>
      <p>
        {en
          ? "Up to 25 requests per list. Pending requests are shown oldest first."
          : "Chaque liste affiche jusqu’à 25 demandes. Les demandes en attente sont présentées de la plus ancienne à la plus récente."}
      </p>
      {error && <p role="alert">{m.failed}</p>}
      {saved && <p aria-live="polite">{en ? "Status updated." : "Statut mis à jour."}</p>}
      <div className="grid gap-10 md:grid-cols-2">
        {(
          [
            ["members", en ? "Membership" : "Adhésions", members, membersError],
            ["volunteers", en ? "Volunteering" : "Bénévolat", volunteers, volunteersError],
          ] as const
        ).map(([kind, title, rows, failed]) => (
          <section key={kind}>
            <h2 className="mb-5 text-3xl">{title}</h2>
            {failed ? (
              <p role="alert">{m.failed}</p>
            ) : !rows?.length ? (
              <p>{empty}</p>
            ) : (
              rows.map((row) => {
                const profile = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
                return (
                  <div key={row.id} className="mb-4 rounded-xl bg-paper-50 p-6">
                    <p className="font-semibold">
                      {profile?.full_name} {profile?.email}
                    </p>
                    <p className="text-muted">{date(row.created_at)}</p>
                    {"skills" in row ? (
                      <p>
                        {[
                          ...skills.filter(
                            (key) => Array.isArray(row.skills) && row.skills.includes(key),
                          ),
                          ...periods.filter((key) => row.availability?.period === key),
                        ]
                          .map((key) => v.labels[key])
                          .join(" · ")}
                      </p>
                    ) : (
                      <p>
                        {en ? "Year" : "Année"} {row.membership_year}
                      </p>
                    )}
                    {controls(kind, row.id)}
                  </div>
                );
              })
            )}
          </section>
        ))}
      </div>
      {inbox && (
        <section>
          <h2 className="mb-4 text-3xl">
            {closed
              ? en
                ? "Closed requests"
                : "Demandes closes"
              : en
                ? "Inbox"
                : "Boîte de réception"}
          </h2>
          <a className="underline" href={`${m.prefix}/studio${closed ? "" : "?closed=1"}`}>
            {closed
              ? en
                ? "View inbox"
                : "Voir la boîte de réception"
              : en
                ? "View closed requests"
                : "Voir les demandes closes"}
          </a>
          {inbox.error ? (
            <p role="alert">{m.failed}</p>
          ) : !inbox.data?.length ? (
            <p>{empty}</p>
          ) : (
            inbox.data.map((row) => (
              <details key={row.id} className="mt-5 rounded-xl bg-paper-50 p-6">
                <summary className="cursor-pointer">
                  {date(row.created_at)} · {row.kind === "assistance" ? "Assistance" : "Contact"} ·{" "}
                  {row.full_name}
                </summary>
                <p className="mt-4">{row.email}</p>
                <p className="whitespace-pre-wrap">{row.message}</p>
                {controls("contact_requests", row.id)}
              </details>
            ))
          )}
        </section>
      )}
    </article>
  );
}
