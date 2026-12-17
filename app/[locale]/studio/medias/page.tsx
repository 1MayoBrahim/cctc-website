import { MediaLibrary, UploadImage } from "@/components/media-library";
import { reviewer } from "@/components/studio-access";
import { notFound } from "next/navigation";
import { z } from "zod";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
export async function generateMetadata({ params }: Props) {
  return {
    title: (await params).locale === "en" ? "Media library · Studio" : "Médiathèque · Studio",
    robots: { index: false, follow: false },
    alternates: null,
  };
}

const filters = z.object({
  q: z.string().trim().max(120).default(""),
  page: z
    .string()
    .regex(/^[1-9]\d{0,4}$/)
    .default("1")
    .transform(Number),
  saved: z.literal("1").optional(),
  error: z.enum(["invalid", "image", "failed", "size"]).optional(),
});
const size = 12;
export default async function LibraryPage({ params, searchParams }: Props) {
  const { admin, client } = await reviewer();
  if (!admin) notFound();
  const parsed = filters.safeParse(await searchParams);
  if (!parsed.success) notFound();
  const { q, page, saved, error } = parsed.data;
  const en = (await params).locale === "en";
  const path = en ? "/en/studio/medias" : "/studio/medias";
  const link = (n: number) => `${path}?${new URLSearchParams({ q, page: String(n) })}`;
  const offset = (page - 1) * size;
  let query = client.from("studio_media").select("*");
  if (q) {
    // Keep the search term inside a quoted PostgREST operand, including commas and parentheses.
    const escaped = q.replace(/[\\%_]/g, "\\$&");
    const pattern = JSON.stringify(`%${escaped}%`);
    query = query.or(`title.ilike.${pattern},folder.ilike.${pattern}`);
  }
  const result = await query
    .order("created_at", { ascending: false })
    .order("id")
    .range(offset, offset + size);
  const images = result.data ?? [];
  const errors = en
    ? {
        invalid: "Check the title, folder and both alternative texts.",
        image: "Choose a valid JPEG, PNG or WebP image.",
        size: "Choose an image no larger than 5 MiB.",
        failed: "Unable to save this image. Please try again.",
      }
    : {
        invalid: "Vérifiez le titre, le dossier et les deux textes alternatifs.",
        image: "Choisissez une image JPEG, PNG ou WebP valide.",
        size: "Choisissez une image de 5 Mio maximum.",
        failed: "Impossible d’enregistrer cette image. Veuillez réessayer.",
      };
  return (
    <article className="mx-auto max-w-xl space-y-8 px-5 py-12 md:px-10">
      <header>
        <h1 className="text-4xl text-ink-950 sm:text-5xl">
          {en ? "Media library" : "Médiathèque"}
        </h1>
        <p className="mt-4 max-w-prose text-muted">
          {en
            ? "Only administrators can see private images. Publish an image to make it available in the page editor."
            : "Seuls les administrateurs peuvent voir les images privées. Publiez une image pour la rendre accessible dans l’éditeur de pages."}
        </p>
      </header>
      {error ? (
        <p role="alert" className="border-l-4 border-ember-700 bg-paper-50 p-5">
          {errors[error]}
        </p>
      ) : saved ? (
        <p aria-live="polite" className="border-l-4 border-saffron-500 bg-paper-50 p-5">
          {en ? "Image saved." : "Image enregistrée."}
        </p>
      ) : null}
      <UploadImage en={en} />
      <section className="space-y-6">
        <h2 className="text-3xl">{en ? "Images" : "Images"}</h2>
        <form action={path} method="get" className="flex flex-wrap items-end gap-4">
          <label className="min-w-0 flex-auto font-medium">
            {en ? "Search by title or folder" : "Rechercher par titre ou dossier"}
            <input
              type="search"
              name="q"
              maxLength={120}
              defaultValue={q}
              className="mt-2 block w-full rounded-md border border-fog-700 bg-paper-50 p-3 font-normal"
            />
          </label>
          <button
            type="submit"
            className="rounded-full bg-ink-950 px-6 py-3 text-paper-50 hover:bg-ember-700"
          >
            {en ? "Search" : "Rechercher"}
          </button>
          {q && (
            <a href={path} className="py-3 underline">
              {en ? "Clear search" : "Effacer la recherche"}
            </a>
          )}
        </form>
        {result.error ? (
          <p role="alert">
            {en ? "Unable to load the library." : "Impossible de charger la médiathèque."}
          </p>
        ) : images.length ? (
          <MediaLibrary en={en} items={images.slice(0, size)} />
        ) : (
          <p className="rounded-xl bg-paper-50 p-6">
            {en ? "No images found." : "Aucune image trouvée."}
          </p>
        )}
        {(page > 1 || images.length > size) && (
          <nav
            aria-label={en ? "Image pages" : "Pages d’images"}
            className="flex flex-wrap items-center gap-6"
          >
            {page > 1 && (
              <a rel="prev" className="py-3 underline" href={link(page - 1)}>
                {en ? "Previous page" : "Page précédente"}
              </a>
            )}
            <span>Page {page}</span>
            {images.length > size && (
              <a rel="next" className="py-3 underline" href={link(page + 1)}>
                {en ? "Next page" : "Page suivante"}
              </a>
            )}
          </nav>
        )}
      </section>
    </article>
  );
}
