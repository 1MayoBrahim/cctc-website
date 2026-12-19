import { Submit } from "@/components/account-panel";
import { BoardPhotoField } from "@/components/board-photo-field";
import { boardInput, boardLabels } from "@/lib/board";
import { version } from "@/lib/cms";
import { editor } from "@/lib/cms-server";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Studio",
  alternates: null,
  robots: { index: false, follow: false },
};

const basePath = (en: boolean) => (en ? "/en/studio/conseil" : "/studio/conseil");

async function save(en: boolean, form: FormData) {
  "use server";
  const { client } = await editor();
  const path = basePath(en);
  const input = Object.fromEntries(form);
  const parsed = boardInput.safeParse(input);
  if (!parsed.success) redirect(`${path}?error=1`);
  const table = client.from("board_members");
  if (form.has("id")) {
    const row = version.safeParse(input);
    if (!row.success) redirect(`${path}?error=1`);
    const { id, updated_at } = row.data;
    const result = await table
      .update(parsed.data)
      .eq("id", id)
      .eq("updated_at", updated_at)
      .select("id")
      .single();
    if (result.error || !result.data) redirect(`${path}?error=1`);
  } else {
    const { error } = await table.insert(parsed.data);
    if (error) redirect(`${path}?error=1`);
  }
  redirect(`${path}?saved=1`);
}

const field = "mt-2 block w-full rounded-md border border-fog-700 bg-white p-3";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ error?: string; saved?: string; edit?: string; page?: string }>;
};

export default async function BoardAdmin({ params, searchParams }: Props) {
  const { client } = await editor();
  const en = (await params).locale === "en";
  const locale = en ? "en" : "fr";
  const t = boardLabels(en);
  const path = basePath(en);
  const query = await searchParams;
  const page = /^[1-9]\d{0,4}$/.test(query.page ?? "") ? Number(query.page) : 1;
  const offset = (page - 1) * 25;
  const { data, error } = await client
    .from("board_members")
    .select(
      "id,full_name,pronouns,role_fr,role_en,bio_fr,bio_en,email,photo_id,order_index,status,updated_at,studio_media(id,alt_fr,alt_en)",
    )
    .order("order_index")
    .order("full_name")
    .order("id")
    .range(offset, offset + 25);
  const rows = data?.slice(0, 25) ?? [];
  const item = rows.find((row) => row.id === query.edit);
  const statuses = ["draft", "published", "archived"] as const;
  const photoMedia = item?.studio_media
    ? Array.isArray(item.studio_media)
      ? item.studio_media[0]
      : item.studio_media
    : null;

  return (
    <article className="mx-auto max-w-xl px-5 py-14 md:px-10">
      <a className="underline" href={en ? "/en/studio" : "/studio"}>
        Studio
      </a>
      <h1 className="my-8 text-4xl">{t.title}</h1>
      {query.saved && <p aria-live="polite">{en ? "Saved." : "Enregistrement effectué."}</p>}
      {(error || query.error || (query.edit && !item)) && (
        <p role="alert">
          {en
            ? "Check the fields or refresh the list. An entry may have changed."
            : "Vérifiez les champs ou actualisez la liste. Une fiche a pu changer."}
        </p>
      )}
      <div className="mt-6 grid items-start gap-10 md:grid-cols-2">
        <section>
          <h2 className="mb-4 text-3xl">{en ? "Members" : "Membres"}</h2>
          <a className="underline" href={path}>
            {en ? "New member" : "Nouveau membre"}
          </a>
          <ul className="my-5">
            {rows.map((row) => (
              <li key={row.id} className="border-t border-paper-200">
                <a
                  className="flex flex-wrap justify-between gap-3 py-4 hover:underline"
                  href={`${path}?page=${page}&edit=${row.id}#entry`}
                >
                  <span>
                    <span className="block">{row.full_name}</span>
                    <span className="block text-sm text-muted">
                      {en ? row.role_en : row.role_fr}
                    </span>
                  </span>
                  <span className="text-muted">
                    {t[statuses.find((status) => status === row.status) ?? "draft"]}
                  </span>
                </a>
              </li>
            ))}
            {!rows.length && (
              <li className="py-4 text-muted">
                {en ? "No members yet. Add one." : "Aucun membre pour le moment. Ajoutez-en un."}
              </li>
            )}
          </ul>
          <div className="flex gap-6 underline">
            {page > 1 && <a href={`${path}?page=${page - 1}`}>{en ? "Previous" : "Précédent"}</a>}
            {data && data.length > 25 && (
              <a href={`${path}?page=${page + 1}`}>{en ? "Next" : "Suivant"}</a>
            )}
          </div>
        </section>
        {(!query.edit || item) && (
          <form
            key={item?.id ?? "new"}
            id="entry"
            className="space-y-5 rounded-xl bg-paper-50 p-6"
            action={save.bind(null, en)}
          >
            <h2 className="text-3xl">
              {item
                ? en
                  ? "Edit member"
                  : "Modifier la fiche"
                : en
                  ? "New member"
                  : "Nouveau membre"}
            </h2>
            {item && (
              <>
                <input type="hidden" name="id" value={item.id} />
                <input type="hidden" name="updated_at" value={item.updated_at} />
              </>
            )}
            <label className="block">
              {en ? "Full name" : "Nom complet"}
              <input
                name="full_name"
                className={field}
                defaultValue={item?.full_name}
                required
                maxLength={160}
              />
            </label>
            <label className="block">
              {t.pronouns} {en ? "(optional)" : "(facultatif)"}
              <input
                name="pronouns"
                className={field}
                defaultValue={item?.pronouns ?? ""}
                maxLength={60}
              />
            </label>
            <label className="block">
              {en ? "Role (French)" : "Fonction (français)"}
              <input
                name="role_fr"
                className={field}
                defaultValue={item?.role_fr}
                required
                maxLength={160}
              />
            </label>
            <label className="block">
              {en ? "Role (English)" : "Fonction (anglais)"}
              <input
                name="role_en"
                className={field}
                defaultValue={item?.role_en}
                required
                maxLength={160}
              />
            </label>
            <label className="block">
              {en ? "Biography (French)" : "Biographie (français)"}
              <textarea
                name="bio_fr"
                className={field}
                defaultValue={item?.bio_fr}
                required
                maxLength={2000}
                rows={5}
              />
            </label>
            <label className="block">
              {en ? "Biography (English)" : "Biographie (anglais)"}
              <textarea
                name="bio_en"
                className={field}
                defaultValue={item?.bio_en}
                required
                maxLength={2000}
                rows={5}
              />
            </label>
            <label className="block">
              {en ? "Email (optional)" : "Courriel (facultatif)"}
              <input
                type="email"
                name="email"
                className={field}
                defaultValue={item?.email ?? ""}
                maxLength={320}
              />
            </label>
            <div>
              <span className="font-medium">{en ? "Portrait" : "Portrait"}</span>
              <p className="mt-1 text-sm text-muted">
                {en
                  ? "Choose a published image from the media library (square or portrait orientation)."
                  : "Choisissez une image publiée dans la médiathèque (orientation carrée ou portrait)."}
              </p>
              <div className="mt-3">
                <BoardPhotoField
                  en={en}
                  locale={locale}
                  initialId={item?.photo_id ?? null}
                  initialAlt={photoMedia ? (en ? photoMedia.alt_en : photoMedia.alt_fr) : null}
                />
              </div>
            </div>
            <label className="block">
              {en ? "Display order" : "Ordre d’affichage"}
              <input
                type="number"
                name="order_index"
                className={field}
                required
                defaultValue={item?.order_index ?? 0}
                min={-2147483648}
                max={2147483647}
              />
            </label>
            <label className="block">
              {en ? "Status" : "Statut"}
              <select className={field} name="status" defaultValue={item?.status ?? "draft"}>
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {t[status]}
                  </option>
                ))}
              </select>
            </label>
            <Submit>{en ? "Save" : "Enregistrer"}</Submit>
          </form>
        )}
      </div>
    </article>
  );
}
