import { Submit } from "@/components/account-panel";
import { AttendanceFields } from "@/components/attendance-fields";
import { reviewer } from "@/components/studio-access";
import { wallClock } from "@/lib/cms";
import { shiftLabels } from "@/lib/shifts";
import { z } from "zod";
import { saveShift } from "./actions";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Studio",
  robots: { index: false, follow: false },
  alternates: null,
};
const number = z.coerce.number().int().min(1).max(99999).catch(1);
const field = "mt-1 block min-w-0 w-full rounded-lg border border-fog-700 bg-white p-3";
type Profile = { full_name: string | null; email: string | null };
function name(profile: Profile | Profile[] | null) {
  const p = Array.isArray(profile) ? profile[0] : profile;
  return [p?.full_name, p?.email].filter(Boolean).join(" · ");
}
type Shift = {
  id: string;
  title: string;
  location: string;
  starts_at: string;
  ends_at: string;
  status: keyof ReturnType<typeof shiftLabels>;
  minutes: number;
  updated_at: string;
  profile_id: string;
  profiles: Profile | Profile[] | null;
};
type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
};
export default async function Schedule({ params, searchParams }: Props) {
  const { client, user } = await reviewer();
  const en = (await params).locale === "en";
  const q = await searchParams;
  const page = number.parse(q.page);
  const group = number.parse(q.group);
  const upcoming = q.upcoming === "1";
  const now = new Date();
  const path = `${en ? "/en" : ""}/studio/benevolat`;
  const link = (p: number, g: number) =>
    `${path}?${new URLSearchParams({ page: String(p), group: String(g), upcoming: upcoming ? "1" : "0" })}`;
  const query = client
    .from("volunteer_shifts")
    .select(
      "id,title,location,starts_at,ends_at,status,minutes,updated_at,profile_id,profiles(full_name,email)",
    );
  if (upcoming) query.gte("ends_at", now.toISOString()).eq("status", "scheduled");
  const [roster, shifts] = await Promise.all([
    client
      .from("volunteers")
      .select("profile_id,profiles(full_name,email)")
      .eq("status", "approved")
      .neq("profile_id", user.id)
      .order("created_at")
      .order("id")
      .range((group - 1) * 50, group * 50),
    query
      .order("starts_at", { ascending: upcoming })
      .order("id")
      .range((page - 1) * 10, page * 10),
  ]);
  const people = roster.data?.slice(0, 50) ?? [];
  const labels = shiftLabels(en);
  const date = new Intl.DateTimeFormat(en ? "en-CA" : "fr-CA", {
    timeZone: "America/Toronto",
    dateStyle: "medium",
    timeStyle: "short",
  });
  const errors: Record<string, string> = en
    ? {
        overlap: "This volunteer already has a shift at that time.",
        invalid:
          "Check the times, attendance and minutes. Shifts must last between one minute and 24 hours.",
        stale: "The shift changed. Review the latest details.",
        failed: "Could not save. Check that the volunteer is still approved.",
      }
    : {
        overlap: "Cette personne a déjà un quart à cette heure.",
        invalid:
          "Vérifiez l’horaire, la présence et les minutes. Durée autorisée de 1 minute à 24 heures.",
        stale: "Ce quart a changé. Vérifiez les informations.",
        failed: "Échec de l’enregistrement. Vérifiez le statut du bénévole.",
      };
  const version = (row: Shift) => (
    <>
      <input type="hidden" name="id" value={row.id} />
      <input type="hidden" name="updated_at" value={row.updated_at} />
    </>
  );
  const schedule = (row?: Shift) => (
    <form
      className="grid min-w-0 gap-4"
      action={saveShift.bind(null, en, row ? page : 1, row ? "edit" : "new")}
    >
      {row && version(row)}
      <label>
        {en ? "Volunteer" : "Bénévole"}
        <select name="profile_id" required className={field} defaultValue={row?.profile_id ?? ""}>
          <option disabled value="">
            {en ? "Choose a volunteer" : "Choisir un bénévole"}
          </option>
          {row && !people.some((p) => p.profile_id === row.profile_id) && (
            <option value={row.profile_id}>{name(row.profiles) || row.profile_id}</option>
          )}
          {people.map((p) => (
            <option key={p.profile_id} value={p.profile_id}>
              {name(p.profiles) || p.profile_id}
            </option>
          ))}
        </select>
      </label>
      <label>
        {en ? "Assignment" : "Mission"}
        <input name="title" required maxLength={120} className={field} defaultValue={row?.title} />
      </label>
      <label>
        {en ? "Location" : "Lieu"}
        <input
          name="location"
          required
          maxLength={160}
          className={field}
          defaultValue={row?.location}
        />
      </label>
      {(["starts_at", "ends_at"] as const).map((key) => (
        <label className="min-w-0" key={key}>
          {key === "starts_at" ? (en ? "Start" : "Début") : en ? "End" : "Fin"}
          <input
            type="datetime-local"
            required
            className={field}
            name={key}
            defaultValue={row ? wallClock(row[key]) : undefined}
          />
        </label>
      ))}
      <Submit>
        {row
          ? en
            ? "Save schedule"
            : "Enregistrer l’horaire"
          : en
            ? "Schedule shift"
            : "Planifier le quart"}
      </Submit>
    </form>
  );
  const failed = en ? "Unable to load records." : "Chargement impossible.";
  return (
    <article className="mx-auto max-w-xl space-y-7 px-5 py-12 [overflow-wrap:anywhere] md:px-10">
      <h1 className="text-4xl">{en ? "Volunteer shifts" : "Quarts de bénévolat"}</h1>
      <p>
        {en
          ? "Montréal time. Assign one approved volunteer per shift. Record actual minutes after the shift ends."
          : "Heure de Montréal. Affectez un bénévole approuvé par quart. Saisissez les minutes effectuées après la fin du quart."}
      </p>
      {q.saved === "1" && (
        <output className="block border-l-4 border-saffron-500 pl-4">
          {en ? "Shift saved." : "Quart enregistré."}
        </output>
      )}
      {q.error && (
        <p role="alert" className="text-ember-700">
          {Object.hasOwn(errors, q.error) ? errors[q.error] : errors.failed}
        </p>
      )}
      <div className="grid items-start gap-8 lg:grid-cols-[2fr_3fr]">
        <section className="min-w-0 space-y-5 rounded-2xl border border-paper-200 bg-paper-50 p-5">
          <h2 className="text-3xl">{en ? "New shift" : "Nouveau quart"}</h2>
          {roster.error ? (
            <p role="alert">{failed}</p>
          ) : people.length ? (
            schedule()
          ) : (
            <p>{en ? "No eligible volunteers." : "Aucun bénévole admissible."}</p>
          )}
          <div className="flex flex-wrap gap-4 underline">
            {group > 1 && (
              <a href={link(page, group - 1)}>
                {en ? "Previous volunteers" : "Bénévoles précédents"}
              </a>
            )}
            {(roster.data?.length ?? 0) > 50 && (
              <a href={link(page, group + 1)}>{en ? "More volunteers" : "Autres bénévoles"}</a>
            )}
          </div>
        </section>
        <section className="min-w-0 space-y-5">
          <h2 className="text-3xl">{en ? "Schedule and attendance" : "Horaire et présences"}</h2>
          <div className="flex gap-5">
            <a
              className="underline aria-current:font-bold"
              aria-current={!upcoming ? "page" : undefined}
              href={path}
            >
              {en ? "All shifts" : "Tous les quarts"}
            </a>
            <a
              className="underline aria-current:font-bold"
              aria-current={upcoming ? "page" : undefined}
              href={`${path}?upcoming=1`}
            >
              {en ? "Upcoming" : "À venir"}
            </a>
          </div>
          {shifts.error ? (
            <p role="alert">{failed}</p>
          ) : !shifts.data?.length ? (
            <p>{en ? "No shifts found." : "Aucun quart trouvé."}</p>
          ) : (
            (shifts.data.slice(0, 10) as Shift[]).map((row) => {
              const end = Date.parse(row.ends_at);
              const start = Date.parse(row.starts_at);
              return (
                <article
                  key={row.id + row.updated_at}
                  className="space-y-4 rounded-2xl border border-paper-200 bg-paper-50 p-5"
                >
                  <div className="flex flex-wrap justify-between gap-2">
                    <h3 className="text-2xl">{row.title}</h3>
                    <p className="rounded-full bg-ink-950 px-3 py-2 text-sm text-white">
                      {labels[row.status]}
                      {row.minutes > 0 && ` · ${row.minutes} min`}
                    </p>
                  </div>
                  <p className="font-medium">{name(row.profiles) || row.profile_id}</p>
                  <p>
                    {date.formatRange(start, end)} · {row.location}
                  </p>
                  {row.profile_id !== user.id && (
                    <>
                      {row.status === "scheduled" && (
                        <details>
                          <summary className="cursor-pointer py-3 underline">
                            {en ? "Edit schedule" : "Modifier l’horaire"}
                          </summary>
                          {schedule(row)}
                        </details>
                      )}
                      <form
                        className="grid gap-4 border-t border-paper-200 pt-4"
                        action={saveShift.bind(null, en, page, "attendance")}
                      >
                        {version(row)}
                        <AttendanceFields
                          en={en}
                          status={row.status}
                          minutes={row.minutes}
                          duration={(end - start) / 60000}
                          ended={end <= now.getTime()}
                        />
                        <Submit>{en ? "Save attendance" : "Enregistrer la présence"}</Submit>
                      </form>
                    </>
                  )}
                </article>
              );
            })
          )}
          <div className="flex gap-5 underline">
            {page > 1 && <a href={link(page - 1, group)}>{en ? "Previous" : "Précédent"}</a>}
            {(shifts.data?.length ?? 0) > 10 && (
              <a href={link(page + 1, group)}>{en ? "Next" : "Suivant"}</a>
            )}
          </div>
        </section>
      </div>
    </article>
  );
}
