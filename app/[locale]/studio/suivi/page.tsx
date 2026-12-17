import { editor } from "@/lib/cms-server";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Studio",
  robots: { index: false, follow: false },
  alternates: null,
};
const transition = z.object({
  id: z.string().uuid(),
  status: z.enum(["new", "triage", "in_service"]),
});
async function advance(en: boolean, id: string, status: string) {
  "use server";
  const { client } = await editor();
  const row = transition.safeParse({ id, status });
  if (!row.success) notFound();
  const next = { new: "triage", triage: "in_service", in_service: "closed" } as const;
  const result = await client
    .from("service_intakes")
    .update({ status: next[row.data.status] })
    .eq("id", id)
    .eq("status", status)
    .select("id")
    .maybeSingle();
  redirect(`${en ? "/en" : ""}/studio/suivi?${result.data && !result.error ? "saved" : "error"}=1`);
}
type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string; events?: string; error?: string; saved?: string }>;
};
export default async function FollowUp({ params, searchParams }: Props) {
  const { client, author } = await editor();
  const en = (await params).locale === "en";
  const base = en ? "/en/studio" : "/studio";
  const path = `${base}/suivi`;
  const query = await searchParams;
  const events = query.events === "1";
  const page = Number(query.page ?? 1);
  if (!Number.isSafeInteger(page) || page < 1 || page > 100000) notFound();
  const offset = (page - 1) * 20;
  const { data, error } = events
    ? await client
        .from("event_registrations")
        .select("id,profiles(email),events(title_fr,title_en,starts_at)")
        .eq("status", "confirmed")
        .order("created_at", { ascending: false })
        .order("id")
        .range(offset, offset + 20)
    : await client
        .from("service_intakes")
        .select(
          "id,status,submitted_at,profiles!service_intakes_profile_id_fkey(email),services(title_fr,title_en)",
        )
        .in("status", ["new", "triage", "in_service"])
        .neq("profile_id", author)
        .order("submitted_at")
        .order("id")
        .range(offset, offset + 20);
  const label = en
    ? ["Review request", "Start support", "Close request"]
    : ["Examiner", "Commencer le suivi", "Clore la demande"];
  const pageLink = (p: number) => `${path}?events=${events ? "1" : "0"}&page=${p}`;
  const title = en ? "Service requests" : "Demandes de service";
  const registrations = en ? "Event registrations" : "Inscriptions aux événements";
  return (
    <article className="mx-auto max-w-xl space-y-8 px-6 py-12 [overflow-wrap:anywhere]">
      <nav className="flex flex-wrap gap-5 underline">
        <a href={base}>Studio</a>
        <a href={path}>{title}</a>
        <a href={`${path}?events=1`}>{registrations}</a>
      </nav>
      <h1 className="text-4xl">{events ? registrations : title}</h1>
      {(error || query.error) && (
        <p role="alert">
          {en
            ? "Unable to complete the request. Refresh and try again."
            : "Opération impossible. Actualisez la page et réessayez."}
        </p>
      )}
      {query.saved && <output>{en ? "Status updated." : "Statut mis à jour."}</output>}
      {data?.length === 0 && <p>{en ? "No records to show." : "Aucun dossier à afficher."}</p>}
      {data?.slice(0, 20).map((row) => {
        const topic = "events" in row ? row.events : row.services;
        const item = Array.isArray(topic) ? topic[0] : topic;
        const profile = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
        const date =
          "submitted_at" in row
            ? row.submitted_at
            : item && "starts_at" in item
              ? item.starts_at
              : null;
        return (
          <section key={row.id} className="space-y-3 border-t border-fog-500 py-5">
            <h2 className="text-2xl">{(en && item?.title_en) || item?.title_fr || row.id}</h2>
            {date && (
              <p>
                {new Date(String(date)).toLocaleString(en ? "en-CA" : "fr-CA", {
                  timeZone: "America/Toronto",
                })}
              </p>
            )}
            <p>{profile?.email}</p>
            {"status" in row && (
              <form action={advance.bind(null, en, row.id, row.status)}>
                <button type="submit" className="rounded-full bg-ink-950 px-5 py-3 text-paper-50">
                  {label[["new", "triage", "in_service"].indexOf(row.status)]}
                </button>
              </form>
            )}
          </section>
        );
      })}
      <div className="flex gap-6 underline">
        {page > 1 && <a href={pageLink(page - 1)}>{en ? "Previous" : "Précédent"}</a>}
        {data && data.length > 20 && <a href={pageLink(page + 1)}>{en ? "Next" : "Suivant"}</a>}
      </div>
    </article>
  );
}
