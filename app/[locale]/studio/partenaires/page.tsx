import { Submit } from "@/components/account-panel";
import { version } from "@/lib/cms";
import { editor } from "@/lib/cms-server";
import { partnerInput, partnerLabels } from "@/lib/partners";
import { redirect } from "next/navigation";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Studio",
  alternates: null,
  robots: { index: false, follow: false },
};
const basePath = (en: boolean) => (en ? "/en/studio/partenaires" : "/studio/partenaires");
async function save(en: boolean, form: FormData) {
  "use server";
  const { client } = await editor();
  const path = basePath(en);
  const input = Object.fromEntries(form);
  const parsed = partnerInput.safeParse(input);
  if (!parsed.success) redirect(`${path}?error=1`);
  const table = client.from("partners");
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
export default async function PartnersAdmin({ params, searchParams }: Props) {
  const { client } = await editor();
  const en = (await params).locale === "en";
  const t = partnerLabels(en);
  const path = basePath(en);
  const query = await searchParams;
  const page = /^[1-9]\d{0,4}$/.test(query.page ?? "") ? Number(query.page) : 1;
  const offset = (page - 1) * 25;
  const { data, error } = await client
    .from("partners")
    .select("id,name,name_en,kind,url,order_index,status,updated_at")
    .order("order_index")
    .order("name")
    .order("id")
    .range(offset, offset + 25);
  const rows = data?.slice(0, 25) ?? [];
  const item = rows.find((row) => row.id === query.edit);
  const statuses = ["draft", "published", "archived"] as const;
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
          <h2 className="mb-4 text-3xl">{en ? "Directory" : "Répertoire"}</h2>
          <a className="underline" href={path}>
            {en ? "New entry" : "Nouvelle fiche"}
          </a>
          <ul className="my-5">
            {rows.map((row) => (
              <li key={row.id} className="border-t border-paper-200">
                <a
                  className="flex flex-wrap justify-between gap-3 py-4 hover:underline"
                  href={`${path}?page=${page}&edit=${row.id}#entry`}
                >
                  <span>{(en && row.name_en) || row.name}</span>
                  <span className="text-muted">
                    {t[statuses.find((status) => status === row.status) ?? "draft"]}
                  </span>
                </a>
              </li>
            ))}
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
                  ? "Edit entry"
                  : "Modifier la fiche"
                : en
                  ? "New entry"
                  : "Nouvelle fiche"}
            </h2>
            {item && (
              <>
                <input type="hidden" name="id" value={item.id} />
                <input type="hidden" name="updated_at" value={item.updated_at} />
              </>
            )}
            <label className="block">
              {en ? "Official name (French)" : "Nom officiel (français)"}
              <input
                name="name"
                className={field}
                defaultValue={item?.name}
                required
                maxLength={160}
              />
            </label>
            <label className="block">
              {en ? "English name (optional)" : "Nom anglais (facultatif)"}
              <input
                name="name_en"
                className={field}
                defaultValue={item?.name_en ?? ""}
                maxLength={160}
              />
            </label>
            <label className="block">
              {en ? "Website (HTTPS, optional)" : "Site web (HTTPS, facultatif)"}
              <input
                type="url"
                name="url"
                className={field}
                defaultValue={item?.url ?? ""}
                maxLength={2048}
              />
            </label>
            <label className="block">
              {en ? "Category" : "Catégorie"}
              <select name="kind" className={field} defaultValue={item?.kind ?? "partner"}>
                <option value="partner">{t.partner}</option>
                <option value="sponsor">{t.sponsor}</option>
              </select>
            </label>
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
