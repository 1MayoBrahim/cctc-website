import { Submit } from "@/components/account-panel";
import { catalogFields, catalogInput, simplePageBlocks } from "@/lib/catalog";
import { version } from "@/lib/cms";
import { editor } from "@/lib/cms-server";
import { redirect } from "next/navigation";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Studio",
  alternates: null,
  robots: { index: false, follow: false },
};
async function save(en: boolean, form: FormData) {
  "use server";
  const { client } = await editor();
  const base = en ? "/en/studio/services" : "/studio/services";
  const parsed = catalogInput.safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect(`${base}?error=1`);
  const item = parsed.data;
  const path = `${base}?kind=${item.kind}`;
  const fields = catalogFields(item);
  const table = client.from(item.kind);
  if (form.has("id")) {
    const row = version.safeParse(Object.fromEntries(form));
    if (!row.success) redirect(`${path}&error=1`);
    const { id, updated_at } = row.data;
    if (item.kind === "pages") {
      const existing = await client
        .from("pages")
        .select("blocks")
        .eq("id", id)
        .eq("updated_at", updated_at)
        .maybeSingle();
      if (!simplePageBlocks.safeParse(existing.data?.blocks).success) redirect(`${path}&error=1`);
    }
    const result = await table
      .update(fields)
      .eq("id", id)
      .eq("updated_at", updated_at)
      .select("id")
      .maybeSingle();
    if (!result.data || result.error) redirect(`${path}&error=1`);
  } else {
    const { error } = await table.insert({
      ...fields,
      slug: item.slug,
      ...(item.kind === "pages" ? { locale: item.locale } : {}),
    });
    if (error) redirect(`${path}&error=1`);
  }
  redirect(`${path}&saved=1`);
}
const field = "mt-2 w-full rounded-md border border-fog-700 bg-white p-3";
type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ kind?: string; edit?: string; error?: string; saved?: string }>;
};
export default async function Catalog({ params, searchParams }: Props) {
  const { client } = await editor();
  const en = (await params).locale === "en";
  const query = await searchParams;
  const pages = query.kind === "pages";
  const kind = pages ? "pages" : "services";
  const base = en ? "/en/studio/services" : "/studio/services";
  const { data, error } = pages
    ? await client
        .from("pages")
        .select("id,slug,locale,status,title,blocks,updated_at")
        .order("title")
    : await client
        .from("services")
        .select("id,slug,status,title_fr,title_en,body_fr,body_en,updated_at")
        .order("title_fr");
  const row = data?.find((r) => r.id === query.edit);
  const block = row && "blocks" in row ? simplePageBlocks.safeParse(row.blocks) : null;
  const canEdit = !query.edit || (row && (!block || block.success));
  return (
    <article className="mx-auto max-w-xl px-5 py-12">
      <nav className="flex flex-wrap gap-6 underline">
        <a href={en ? "/en/studio" : "/studio"}>Studio</a>
        <a href={base}>Services</a>
        <a href={`${base}?kind=pages`}>Pages</a>
      </nav>
      <h1 className="my-8 text-4xl">
        {pages
          ? en
            ? "Resource pages"
            : "Pages de ressources"
          : en
            ? "Service catalogue"
            : "Catalogue de services"}
      </h1>
      {(error || query.error || !canEdit) && (
        <p role="alert">
          {en
            ? "Unable to load or save this format. Check the address and reload the latest version."
            : "Chargement ou enregistrement impossible. Vérifiez le lien et rechargez la dernière version."}
        </p>
      )}
      {query.saved && <output>{en ? "Saved" : "Enregistré"}</output>}
      <div className="grid gap-10 md:grid-cols-[1fr_2fr]">
        <div>
          <a className="inline-block py-3 font-semibold underline" href={`${base}?kind=${kind}`}>
            {en ? "Create new" : "Ajouter"}
          </a>
          {data?.map((r) => (
            <a
              className="block border-t border-fog-500 py-3 underline"
              key={r.id}
              href={`${base}?kind=${kind}&edit=${r.id}`}
            >
              {"title" in r ? `${r.title} (${r.locale})` : en ? r.title_en : r.title_fr} ·{" "}
              {r.status}
            </a>
          ))}
        </div>
        {canEdit && (
          <form key={row?.id ?? kind} action={save.bind(null, en)} className="space-y-5">
            <input type="hidden" name="kind" value={kind} />
            {row && (
              <>
                <input type="hidden" name="id" value={row.id} />
                <input type="hidden" name="updated_at" value={row.updated_at} />
              </>
            )}
            <label className="block">
              {en
                ? "URL slug (lowercase, digits and hyphens)"
                : "Identifiant URL (minuscules, chiffres et traits d’union)"}
              <input
                className={field}
                name="slug"
                required
                readOnly={!!row}
                pattern="[a-z0-9]+(-[a-z0-9]+)*"
                maxLength={100}
                defaultValue={row?.slug}
              />
            </label>
            {pages ? (
              <>
                <label className="block">
                  {en ? "Language" : "Langue"}
                  <select
                    name="locale"
                    className={field}
                    defaultValue={row && "locale" in row ? row.locale : en ? "en" : "fr"}
                  >
                    {["fr", "en"]
                      .filter((l) => !row || !("locale" in row) || l === row.locale)
                      .map((l) => (
                        <option key={l}>{l}</option>
                      ))}
                  </select>
                </label>
                <label className="block">
                  {en ? "Title" : "Titre"}
                  <input
                    className={field}
                    name="title"
                    required
                    maxLength={180}
                    defaultValue={row && "title" in row ? row.title : ""}
                  />
                </label>
                <label className="block">
                  {en ? "Page text" : "Texte de la page"}
                  <textarea
                    className={field}
                    name="body"
                    required
                    rows={9}
                    maxLength={20000}
                    defaultValue={block?.data?.[0]?.text}
                  />
                </label>
              </>
            ) : (
              (["fr", "en"] as const).map((l) => (
                <fieldset key={l}>
                  <legend className="font-semibold">{l === "fr" ? "Français" : "English"}</legend>
                  <label className="block">
                    {en ? "Title" : "Titre"}
                    <input
                      name={`title_${l}`}
                      className={field}
                      required
                      maxLength={180}
                      defaultValue={row && "title_fr" in row ? (row[`title_${l}`] ?? "") : ""}
                    />
                  </label>
                  <label className="block">
                    {en ? "Description" : "Description"}
                    <textarea
                      className={field}
                      name={`body_${l}`}
                      rows={5}
                      required
                      maxLength={20000}
                      defaultValue={row && "body_fr" in row ? (row[`body_${l}`] ?? "") : ""}
                    />
                  </label>
                </fieldset>
              ))
            )}
            <label className="block">
              {en ? "Visibility" : "Visibilité"}
              <select className={field} name="status" defaultValue={row?.status ?? "draft"}>
                <option value="draft">{en ? "Draft" : "Brouillon"}</option>
                <option value="published">{en ? "Publish now" : "Publier maintenant"}</option>
                <option value="archived">{en ? "Archive" : "Archiver"}</option>
              </select>
            </label>
            <Submit>{en ? "Save" : "Enregistrer"}</Submit>
          </form>
        )}
      </div>
    </article>
  );
}
