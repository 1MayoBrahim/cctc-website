import { CmsForm, type Editing } from "@/components/cms-form";
import { collection } from "@/lib/cms";
import { editor } from "@/lib/cms-server";
import { topics } from "@/lib/editorial";
import { notFound } from "next/navigation";
import { z } from "zod";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Studio · CMS",
  robots: { index: false, follow: false },
  alternates: null,
};

const query = z.object({
  kind: collection.default("posts"),
  edit: z.union([z.literal("new"), z.string().uuid()]).optional(),
  page: z
    .string()
    .regex(/^[1-9]\d{0,4}$/)
    .default("1")
    .transform(Number),
  saved: z.literal("1").optional(),
});
type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
export default async function Content({ params, searchParams }: Props) {
  const { client } = await editor();
  const { locale } = await params;
  const en = locale === "en";
  const base = en ? "/en/studio" : "/studio";
  const path = `${base}/contenu`;
  const result = query.safeParse(await searchParams);
  if (!result.success) notFound();
  const { kind, edit, page, saved } = result.data;
  const events = kind === "events";
  const link = `${path}?kind=${kind}`;
  const labels = en
    ? {
        posts: "News",
        events: "Events",
        draft: "Draft",
        published: "Published",
        archived: "Archived",
      }
    : {
        posts: "Actualités",
        events: "Événements",
        draft: "Brouillon",
        published: "Publié",
        archived: "Archivé",
      };
  const failed = (
    <p role="alert">{en ? "Unable to load content." : "Impossible de charger le contenu."}</p>
  );
  const add = events
    ? en
      ? "New event"
      : "Nouvel événement"
    : en
      ? "New article"
      : "Nouvel article";
  if (edit) {
    let row: Editing | null = null;
    if (edit !== "new") {
      const { data, error } = await client
        .from(kind)
        .select(
          events
            ? "id,updated_at,status,slug,title_fr,title_en,description_fr,description_en,capacity,location,starts_at,ends_at"
            : "id,updated_at,status,slug,title,locale,excerpt,body_mdx,category_id,featured_image_id",
        )
        .eq("id", edit)
        .maybeSingle();
      if (error) return failed;
      if (!data) notFound();
      row = data as unknown as Editing;
    }
    return (
      <article className="mx-auto max-w-[52rem] px-5 py-12 md:px-10">
        <a href={link} className="underline">
          {labels[kind]}
        </a>
        <h1 className="mt-6 text-4xl">
          {row ? (en ? "Edit content" : "Modifier le contenu") : add}
        </h1>
        {row && (
          <p className="mt-3 text-muted">
            {labels[row.status as "published" | "draft" | "archived"]}
          </p>
        )}
        <CmsForm
          categories={events ? null : await topics()}
          key={edit}
          locale={locale}
          kind={kind}
          row={row}
        />
      </article>
    );
  }
  const offset = (page - 1) * 20;
  const { data, error } = await client
    .from(kind)
    .select(events ? "id,title_fr,title_en,status" : "id,title,locale,status")
    .order("updated_at", { ascending: false })
    .order("id")
    .range(offset, offset + 20);
  const rows = data as unknown as Array<
    Pick<Editing, "id" | "title_fr" | "title_en" | "title" | "locale"> & {
      status: "draft" | "published" | "archived";
    }
  > | null;
  return (
    <article className="mx-auto max-w-xl space-y-8 px-5 py-12 md:px-10">
      <a href={base} className="underline">
        Studio
      </a>
      <h1 className="text-5xl">{en ? "Content" : "Contenu"}</h1>
      <div className="flex flex-wrap items-center gap-6">
        {collection.options.map((key) => (
          <a
            key={key}
            className="py-3 font-medium underline-offset-8 hover:underline aria-[current=page]:underline"
            aria-current={kind === key ? "page" : undefined}
            href={`${path}?kind=${key}`}
          >
            {labels[key]}
          </a>
        ))}
        <a href={`${link}&edit=new`} className="rounded-full bg-ink-950 px-5 py-3 text-paper-50">
          {add}
        </a>
      </div>
      {saved && <p aria-live="polite">{en ? "Content saved." : "Contenu enregistré."}</p>}
      {error ? (
        failed
      ) : !rows?.length ? (
        <p>{en ? "No entries." : "Aucun contenu."}</p>
      ) : (
        <ul>
          {rows.slice(0, 20).map((row) => (
            <li key={row.id}>
              <a
                href={`${link}&edit=${row.id}`}
                className="flex flex-wrap items-center justify-between gap-4 border-t border-paper-200 py-5 hover:underline"
              >
                <span className="text-lg font-medium">
                  {events ? (en && row.title_en ? row.title_en : row.title_fr) : row.title}
                </span>
                <span className="text-sm text-muted">
                  {row.locale && `${row.locale.toUpperCase()} · `}
                  {labels[row.status]}
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
      <div className="flex gap-6 underline">
        {page > 1 && (
          <a href={`${link}&page=${page - 1}`}>{en ? "Previous page" : "Page précédente"}</a>
        )}
        {rows && rows.length > 20 && (
          <a href={`${link}&page=${page + 1}`}>{en ? "Next page" : "Page suivante"}</a>
        )}
      </div>
    </article>
  );
}
