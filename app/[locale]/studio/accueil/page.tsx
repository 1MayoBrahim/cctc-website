import { HomeEditor } from "@/components/home-editor";
import { reviewer } from "@/components/studio-access";
import { homeRecord, homepage } from "@/lib/homepage";
import { publishedPhoto } from "@/lib/homepage-server";
import { getTranslations } from "next-intl/server";
import { notFound, redirect } from "next/navigation";
export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false }, alternates: null };
async function publish(locale: string, version: string | null, form: FormData) {
  "use server";
  const { admin, client } = await reviewer();
  if (!admin) notFound();
  const en = locale === "en";
  const base = en ? "/en/studio/accueil" : "/studio/accueil";
  const parsed = homepage.safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect(`${base}?error=invalid`);
  const values = parsed.data;
  if (values.image_id && !(await publishedPhoto(client, values.image_id, en)))
    redirect(`${base}?error=image`);
  const record = homeRecord(values);
  const table = client.from("homepage");
  const write = version
    ? table.update(record).eq("locale", locale).eq("updated_at", version)
    : table.insert({ ...record, locale });
  const { data, error } = await write.select("locale").maybeSingle();
  if (error && error.code !== "23505") redirect(`${base}?error=failed`);
  if (!data) redirect(`${base}?error=conflict`);
  redirect(`${base}?saved=1`);
}
type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
};
export default async function HomeStudio({ params, searchParams }: Props) {
  const { admin, client } = await reviewer();
  if (!admin) notFound();
  const { locale } = await params;
  const en = locale === "en";
  const query = await searchParams;
  const t = await getTranslations({ locale, namespace: "home" });
  const { data, error } = await client
    .from("homepage")
    .select("*")
    .eq("locale", locale)
    .maybeSingle();
  const initial = homepage.safeParse(data ?? {});
  const photo = initial.success
    ? await publishedPhoto(client, initial.data.image_id, en)
    : undefined;
  const message =
    query.error === "conflict"
      ? en
        ? "Someone else changed this homepage. Review the latest version."
        : "La page a été modifiée ailleurs. Vérifiez la dernière version."
      : query.error === "image"
        ? en
          ? "Select a published image."
          : "Sélectionnez une image publiée."
        : query.error === "invalid"
          ? en
            ? "Check the fields and use an internal path for the featured link."
            : "Vérifiez les champs et utilisez un chemin interne pour le lien."
          : en
            ? "Publication failed. Try again."
            : "Échec de la publication. Réessayez.";
  return (
    <article className="mx-auto max-w-xl space-y-6 px-5 py-12 md:px-10">
      <h1 className="text-4xl">{en ? "English homepage" : "Page d’accueil en français"}</h1>
      <p>
        {en
          ? "Changes apply only to the English homepage."
          : "Les modifications concernent uniquement la page française."}{" "}
        <a className="underline" href={en ? "/studio/accueil" : "/en/studio/accueil"}>
          {en ? "Edit French" : "Modifier la version anglaise"}
        </a>
      </p>
      {query.error && <p role="alert">{message}</p>}
      {query.saved === "1" && (
        <output>
          {en ? "Published." : "Publication effectuée."}{" "}
          <a className="underline" href={en ? "/en" : "/"}>
            {en ? "View homepage" : "Voir l’accueil"}
          </a>
        </output>
      )}
      {error || photo === null || !initial.success ? (
        <p role="alert">
          {en ? "Unable to load homepage settings." : "Chargement des paramètres impossible."}
        </p>
      ) : (
        <HomeEditor
          key={data?.updated_at ?? "new"}
          en={en}
          initial={{ ...initial.data, image_id: photo?.id ?? "" }}
          initialAlt={photo?.alt ?? ""}
          defaults={{ title: t("heroTitle"), lead: t("heroLead") }}
          action={publish.bind(null, locale, data?.updated_at ?? null)}
        />
      )}
    </article>
  );
}
