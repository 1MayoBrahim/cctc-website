import { auditAccess, auditColumns, auditLabel, auditPage, auditPageSize } from "@/lib/audit";
import { membership } from "@/lib/auth/membership";
import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ page?: string }> };
function title(locale: string) {
  return locale === "en" ? "Audit log" : "Journal d’audit";
}
export async function generateMetadata({ params }: Props) {
  return {
    title: title((await params).locale),
    robots: { index: false, follow: false },
    alternates: null,
  };
}

export default async function Journal({ params, searchParams }: Props) {
  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) notFound();
  const { data: profile } = await client
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  if (!auditAccess(profile?.role)) notFound();

  const { locale } = await params;
  const en = locale === "en";
  const m = membership(locale);
  const page = auditPage((await searchParams).page);
  const offset = (page - 1) * auditPageSize;
  const { data, error } = await client
    .from("audit_log")
    .select(auditColumns)
    .order("id", { ascending: false })
    .range(offset, offset + auditPageSize);
  const formatter = new Intl.DateTimeFormat(en ? "en-CA" : "fr-CA", {
    dateStyle: "medium",
    timeStyle: "long",
    timeZone: "America/Toronto",
  });

  return (
    <article className="mx-auto max-w-xl [overflow-wrap:anywhere] px-5 py-12 md:px-10">
      <a href={`${m.prefix}/studio`} className="underline">
        {en ? "Back to Studio" : "Retour au Studio"}
      </a>
      <h1 className="mt-6 text-4xl sm:text-5xl">{title(locale)}</h1>
      <p className="my-5 text-muted">
        {en
          ? "Newest entries first. Times are shown in Toronto time."
          : "Les entrées les plus récentes figurent en premier. Les heures sont celles de Toronto."}
      </p>
      {error ? (
        <p role="alert">{m.failed}</p>
      ) : !data?.length ? (
        <p>{en ? "No entries on this page." : "Aucune entrée sur cette page."}</p>
      ) : (
        <ol className="divide-y divide-paper-200">
          {data.slice(0, auditPageSize).map((row) => (
            <li key={row.id} className="grid gap-3 py-5 lg:grid-cols-2">
              <div>
                <p className="text-sm text-muted">
                  #{row.id} · <time dateTime={row.at}>{formatter.format(new Date(row.at))}</time>
                </p>
                <p className="mt-2 font-semibold">
                  {auditLabel("action", row.action, en)} ·{" "}
                  {auditLabel("entity", row.entity_type, en)}
                </p>
              </div>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                <dt>{en ? "Actor ID" : "ID du compte"}</dt>
                <dd className="font-mono">{row.actor_id ?? "—"}</dd>
                <dt>{en ? "Record ID" : "ID de la fiche"}</dt>
                <dd className="font-mono">{row.entity_id ?? "—"}</dd>
              </dl>
            </li>
          ))}
        </ol>
      )}
      <nav className="mt-8 flex flex-wrap gap-6" aria-label={title(locale)}>
        {page > 1 && (
          <a className="underline" rel="prev" href={`?page=${page - 1}`}>
            {en ? "Previous" : "Précédente"}
          </a>
        )}
        <span aria-current="page">Page {page}</span>
        {data && data.length > auditPageSize && page < 999999 && (
          <a className="underline" rel="next" href={`?page=${page + 1}`}>
            {en ? "Next" : "Suivante"}
          </a>
        )}
      </nav>
    </article>
  );
}
