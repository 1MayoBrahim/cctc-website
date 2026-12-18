import { reviewer } from "@/components/studio-access";
import { StudioDecision } from "@/components/studio-decision";
import { StudioSummary, studioSummary } from "@/components/studio-summary";
import { membership } from "@/lib/auth/membership";
import { decision, periods, skills, volunteerCopy } from "@/lib/auth/reviews";
import { queueTotal } from "@/lib/dashboard";
import { ArrowUpRight, CalendarPlus, FilePlus, Inbox, ShieldCheck } from "lucide-react";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";

export const dynamic = "force-dynamic";
export const metadata = { title: "Studio" };

const pageSize = 25;
const page = z.coerce.number().int().min(1).max(99999).catch(1);
const state = z.object({
  members: page,
  volunteers: page,
  contact_requests: page,
  closed: z.literal("1").optional(),
});
type State = z.infer<typeof state>;
type Queue = "members" | "volunteers" | "contact_requests";

function dashboard(locale: string, view: State, notice?: string) {
  const params = new URLSearchParams();
  for (const kind of ["members", "volunteers", "contact_requests"] as const) {
    if (view[kind] > 1) params.set(kind, String(view[kind]));
  }
  if (view.closed) params.set("closed", "1");
  if (notice) params.set("result", notice);
  return `${membership(locale).prefix}/studio${params.size ? `?${params}` : ""}`;
}

async function review(
  locale: string,
  view: State,
  kindValue: Queue,
  idValue: string,
  form: FormData,
) {
  "use server";
  const { client, user, admin } = await reviewer();
  const current = state.safeParse(view);
  const input = decision.safeParse({ kind: kindValue, id: idValue, action: form.get("decision") });
  if (!input.success || !current.success) notFound();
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

  redirect(dashboard(locale, current.data, error ? "error" : action));
}

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
export default async function Studio({ params, searchParams }: Props) {
  const { locale } = await params;
  const en = locale === "en";
  const raw = await searchParams;
  const parsed = state.safeParse(raw);
  if (!parsed.success) notFound();
  const view = parsed.data;
  const closed = view.closed === "1";
  const { client, user, admin } = await reviewer();
  const m = membership(locale);
  const v = volunteerCopy(locale);
  const range = (kind: Queue): [number, number] => [
    (view[kind] - 1) * pageSize,
    view[kind] * pageSize,
  ];
  const [
    { data: members, count: memberCount, error: membersError },
    { data: volunteers, count: volunteerCount, error: volunteersError },
    inbox,
    summary,
  ] = await Promise.all([
    client
      .from("members")
      .select("id,created_at,membership_year,profiles(email,full_name)", { count: "exact" })
      .eq("status", "pending")
      .neq("profile_id", user.id)
      .order("created_at")
      .order("id")
      .range(...range("members")),
    client
      .from("volunteers")
      .select("id,created_at,skills,availability,profiles(email,full_name)", { count: "exact" })
      .eq("status", "pending")
      .neq("profile_id", user.id)
      .order("created_at")
      .order("id")
      .range(...range("volunteers")),
    admin
      ? client
          .from("contact_requests")
          .select("id,created_at,kind,full_name,email,message", { count: "exact" })
          .eq("status", closed ? "closed" : "new")
          .order("created_at", { ascending: !closed })
          .order("id")
          .range(...range("contact_requests"))
      : null,
    studioSummary(closed),
  ]);
  const unknown = en ? "Unavailable" : "Indisponible";
  const kpi = {
    members: queueTotal(memberCount, members?.length, view.members, pageSize) ?? unknown,
    volunteers:
      queueTotal(volunteerCount, volunteers?.length, view.volunteers, pageSize) ?? unknown,
    requests: closed
      ? (summary.openCount ?? unknown)
      : (queueTotal(inbox?.count ?? null, inbox?.data?.length, view.contact_requests, pageSize) ??
        unknown),
  };
  const empty = (
    <div className="flex items-start gap-3 rounded-xl border border-dashed border-fog-500 p-6 text-muted">
      <Inbox size={18} aria-hidden="true" className="mt-1 shrink-0 text-ember-700" />
      <p>{en ? "No requests in this queue." : "Aucune demande dans cette file."}</p>
    </div>
  );
  const controls = (kind: Queue, id: string) => (
    <form
      action={review.bind(null, locale, view, kind, id)}
      className="mt-5 flex flex-wrap gap-3 border-t border-paper-200 pt-4"
    >
      {kind === "contact_requests" ? (
        closed ? (
          <StudioDecision value="reopen" label={en ? "Reopen" : "Rouvrir"} />
        ) : (
          <StudioDecision value="close" label={en ? "Close request" : "Clore la demande"} />
        )
      ) : (
        <>
          <StudioDecision value="approve" label={en ? "Approve" : "Accepter"} />
          <StudioDecision value="reject" label={en ? "Decline" : "Refuser"} />
        </>
      )}
    </form>
  );
  const pagination = (kind: Queue, length: number) => {
    const number = view[kind];
    const href = (n: number) => `${dashboard(locale, { ...view, [kind]: n })}#${kind}`;
    if (number === 1 && length <= pageSize) return null;
    return (
      <div className="mt-5 flex flex-wrap items-center gap-5 text-sm">
        {number > 1 && (
          <a className="py-3 underline" href={href(number - 1)}>
            {en ? "Previous page" : "Page précédente"}
          </a>
        )}
        <span>Page {number}</span>
        {length > pageSize && (
          <a className="py-3 underline" href={href(number + 1)}>
            {en ? "Next page" : "Page suivante"}
          </a>
        )}
      </div>
    );
  };
  const feedback = {
    approve: en ? "Application approved." : "Demande acceptée.",
    reject: en ? "Application declined." : "Demande refusée.",
    close: en ? "Request closed." : "Demande close.",
    reopen: en ? "Request reopened." : "Demande rouverte.",
  };
  const result = z.enum(["approve", "reject", "close", "reopen"]).safeParse(raw.result);
  const date = (value: string) =>
    new Date(value).toLocaleDateString(en ? "en-CA" : "fr-CA", {
      timeZone: "America/Toronto",
      dateStyle: "long",
    });
  return (
    <article className="mx-auto max-w-xl [overflow-wrap:anywhere] space-y-10 px-5 py-12 md:px-10">
      <header className="space-y-6">
        <div aria-hidden="true" className="flex h-2 w-28">
          <span className="flex-1 bg-ink-950" />
          <span className="flex-1 bg-saffron-500" />
          <span className="flex-1 bg-ember-600" />
        </div>
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div>
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.12em] text-ember-700 before:h-0.5 before:w-8 before:shrink-0 before:bg-ember-600">
              {en ? "Administration" : "Administration"}
            </p>
            <h1 className="mt-3 text-5xl text-ink-950">Studio</h1>
            <p className="mt-3 max-w-[56ch] text-muted">
              {en
                ? "Pending requests appear oldest first, up to 25 per page."
                : "Les demandes en attente sont classées de la plus ancienne à la plus récente, à raison de 25 par page."}
            </p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-paper-200 bg-paper-50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-ember-700">
            <ShieldCheck size={14} aria-hidden="true" />
            {admin ? (en ? "Administrator" : "Administration") : en ? "Staff" : "Équipe"}
          </span>
        </div>
        <nav
          aria-label={en ? "Quick actions" : "Actions rapides"}
          className="flex flex-wrap gap-3 text-sm font-semibold"
        >
          <a
            className="inline-flex items-center gap-2 rounded-full bg-ink-950 px-5 py-3 text-paper-50 hover:underline"
            href={`${membership(locale).prefix}/studio/contenu?kind=posts&edit=new`}
          >
            <FilePlus size={17} aria-hidden="true" />
            {en ? "New article" : "Nouvel article"}
          </a>
          <a
            className="inline-flex items-center gap-2 rounded-full border border-ink-950 px-5 py-3 hover:underline"
            href={`${membership(locale).prefix}/studio/contenu?kind=events&edit=new`}
          >
            <CalendarPlus size={17} aria-hidden="true" />
            {en ? "New event" : "Nouvel événement"}
          </a>
        </nav>
        <div
          className={
            admin ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-3" : "grid gap-4 sm:grid-cols-2"
          }
        >
          <a
            href={`${dashboard(locale, view)}#members`}
            className="group flex items-end justify-between gap-4 rounded-xl border border-paper-200 bg-paper-50 p-5 hover:border-ember-600"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ember-700">
                {en ? "Membership pending" : "Adhésions en attente"}
              </p>
              <p className="mt-2 font-display text-3xl text-ink-950">{kpi.members}</p>
            </div>
            <ArrowUpRight
              aria-hidden="true"
              className="text-ember-700 motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5 transition-transform"
            />
          </a>
          <a
            href={`${dashboard(locale, view)}#volunteers`}
            className="group flex items-end justify-between gap-4 rounded-xl border border-paper-200 bg-paper-50 p-5 hover:border-ember-600"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ember-700">
                {en ? "Volunteers pending" : "Bénévoles en attente"}
              </p>
              <p className="mt-2 font-display text-3xl text-ink-950">{kpi.volunteers}</p>
            </div>
            <ArrowUpRight
              aria-hidden="true"
              className="text-ember-700 motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5 transition-transform"
            />
          </a>
          {admin && (
            <a
              href={`${dashboard(locale, { ...view, closed: undefined, contact_requests: 1 })}#contact_requests`}
              className="group flex items-end justify-between gap-4 rounded-xl border border-paper-200 bg-paper-50 p-5 hover:border-ember-600"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ember-700">
                  {en ? "Open contact requests" : "Demandes ouvertes"}
                </p>
                <p className="mt-2 font-display text-3xl text-ink-950">{kpi.requests}</p>
              </div>
              <ArrowUpRight
                aria-hidden="true"
                className="text-ember-700 motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5 transition-transform"
              />
            </a>
          )}
        </div>
      </header>
      {raw.result === "error" && (
        <p role="alert" className="border-l-4 border-ember-700 bg-paper-50 p-5">
          {en
            ? "The status could not be changed. Refresh the list to check whether someone else reviewed this request."
            : "Le statut n’a pas pu être modifié. Actualisez la liste pour vérifier si cette demande a déjà été traitée."}
        </p>
      )}
      {result.success && (
        <div aria-live="polite" className="border-l-4 border-saffron-500 bg-paper-50 p-5">
          <strong>{en ? "Status updated." : "Statut mis à jour."}</strong> {feedback[result.data]}
        </div>
      )}
      <StudioSummary en={en} summary={summary} />
      <div className="grid gap-10 md:grid-cols-2">
        {(
          [
            ["members", en ? "Membership" : "Adhésions", members, membersError],
            ["volunteers", en ? "Volunteering" : "Bénévolat", volunteers, volunteersError],
          ] as const
        ).map(([kind, title, rows, failed]) => (
          <section key={kind} id={kind} className="scroll-mt-6">
            <h2 className="mb-5 text-3xl">{title}</h2>
            {failed ? (
              <p role="alert">{m.failed}</p>
            ) : !rows?.length ? (
              empty
            ) : (
              rows.slice(0, pageSize).map((row) => {
                const profile = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
                return (
                  <div key={row.id} className="mb-4 rounded-xl bg-paper-50 p-6">
                    <p className="font-semibold">{profile?.full_name}</p>
                    <p>{profile?.email}</p>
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
            {!failed && pagination(kind, rows?.length ?? 0)}
          </section>
        ))}
      </div>
      {inbox && (
        <section id="contact_requests" className="scroll-mt-6 border-t border-paper-200 pt-8">
          <h2 className="mb-4 text-3xl">
            {closed
              ? en
                ? "Closed requests"
                : "Demandes closes"
              : en
                ? "Inbox"
                : "Boîte de réception"}
          </h2>
          <a
            className="underline"
            href={`${dashboard(locale, { ...view, closed: closed ? undefined : "1", contact_requests: 1 })}#contact_requests`}
          >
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
            empty
          ) : (
            inbox.data.slice(0, pageSize).map((row) => (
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
          {!inbox.error && pagination("contact_requests", inbox.data?.length ?? 0)}
        </section>
      )}
    </article>
  );
}
