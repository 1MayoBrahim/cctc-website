import { PageEditor } from "@/components/page-editor";
import { reviewer } from "@/components/studio-access";
import { pageBlocks, slug as slugSchema } from "@/lib/catalog";
import { status, version } from "@/lib/cms";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Studio — Pages avancées",
  alternates: null,
  robots: { index: false, follow: false },
};

const title = z.string().trim().min(1).max(180);
const locale = z.enum(["fr", "en"]);
const blocksJson = z
  .string()
  .transform((raw, ctx) => {
    try {
      return JSON.parse(raw);
    } catch {
      ctx.addIssue({ code: "custom", message: "invalid-json" });
      return z.NEVER;
    }
  })
  .pipe(pageBlocks);

const createInput = z.object({ slug: slugSchema, locale, title, status, blocks: blocksJson });
const updateInput = z.object({ title, status, blocks: blocksJson });

type ErrorCode = "invalid" | "json" | "blocks" | "duplicate" | "conflict" | "failed";
const errorMessages: Record<ErrorCode, { fr: string; en: string }> = {
  invalid: {
    fr: "Formulaire invalide. Vérifiez chaque champ.",
    en: "Invalid form. Check each field.",
  },
  json: {
    fr: "JSON invalide. Vérifiez la syntaxe (virgules, guillemets, crochets).",
    en: "Invalid JSON. Check syntax (commas, quotes, brackets).",
  },
  blocks: {
    fr: "La structure des blocs n'est pas valide. Vérifiez les champs.",
    en: "The block structure is not valid. Check the fields.",
  },
  duplicate: {
    fr: "Une page avec ce slug et cette langue existe déjà.",
    en: "A page with this slug and locale already exists.",
  },
  conflict: {
    fr: "La page a été modifiée par ailleurs. Rechargez pour voir la version la plus récente.",
    en: "The page was changed elsewhere. Reload to see the latest version.",
  },
  failed: {
    fr: "Enregistrement impossible. Veuillez réessayer.",
    en: "Unable to save. Please try again.",
  },
};

async function save(en: boolean, form: FormData) {
  "use server";
  const { client, admin } = await reviewer();
  if (!admin) notFound();
  const base = en ? "/en/studio/pages-avancees" : "/studio/pages-avancees";

  const isUpdate = form.has("id");
  const raw = Object.fromEntries(form);
  const parsed = isUpdate ? updateInput.safeParse(raw) : createInput.safeParse(raw);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const code: ErrorCode = issue?.path.includes("blocks")
      ? issue.message === "invalid-json"
        ? "json"
        : "blocks"
      : "invalid";
    const back = isUpdate
      ? `${base}?edit=${form.get("id")}&error=${code}`
      : `${base}?error=${code}`;
    redirect(back);
  }

  const common = {
    title: parsed.data.title,
    status: parsed.data.status,
    blocks: parsed.data.blocks,
    published_at: parsed.data.status === "published" ? new Date().toISOString() : null,
  };

  if (isUpdate) {
    const row = version.safeParse(raw);
    if (!row.success) redirect(`${base}?edit=${form.get("id")}&error=conflict`);
    const { id, updated_at } = row.data;
    const result = await client
      .from("pages")
      .update(common)
      .eq("id", id)
      .eq("updated_at", updated_at)
      .select("id")
      .maybeSingle();
    if (!result.data || result.error) redirect(`${base}?edit=${id}&error=conflict`);
    redirect(`${base}?edit=${id}&saved=1`);
  }

  const created = parsed.data as z.infer<typeof createInput>;
  const { data: inserted, error } = await client
    .from("pages")
    .insert({ ...common, slug: created.slug, locale: created.locale })
    .select("id")
    .maybeSingle();
  if (error || !inserted) {
    const code: ErrorCode = error?.code === "23505" ? "duplicate" : "failed";
    redirect(`${base}?error=${code}`);
  }
  redirect(`${base}?edit=${inserted.id}&saved=1`);
}

const field = "mt-2 w-full rounded-md border border-fog-700 bg-white p-3";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ edit?: string; error?: string; saved?: string }>;
};

export default async function AdvancedPages({ params, searchParams }: Props) {
  const { client, admin } = await reviewer();
  if (!admin) notFound();
  const en = (await params).locale === "en";
  const query = await searchParams;
  const base = en ? "/en/studio/pages-avancees" : "/studio/pages-avancees";

  const { data, error } = await client
    .from("pages")
    .select("id,slug,locale,status,title,blocks,updated_at")
    .order("title");

  const row = data?.find((r) => r.id === query.edit);
  const defaults = row
    ? {
        slug: row.slug,
        locale: row.locale as "fr" | "en",
        title: row.title,
        status: row.status as "draft" | "published" | "archived",
        blocks: JSON.stringify(row.blocks, null, 2),
      }
    : {
        slug: "",
        locale: en ? ("en" as const) : ("fr" as const),
        title: "",
        status: "draft" as const,
        blocks: "",
      };

  const errCode = (query.error as ErrorCode | undefined) ?? null;
  const errorText = errCode ? errorMessages[errCode]?.[en ? "en" : "fr"] : null;

  return (
    <article className="mx-auto max-w-xl px-5 py-12 md:px-10">
      <header className="space-y-4">
        <h1 className="text-4xl text-ink-950">{en ? "Advanced pages" : "Pages avancées"}</h1>
        <p className="max-w-[60ch] text-muted">
          {en
            ? "Compose rich resource pages using validated blocks. For simple one-paragraph pages, use Services and pages."
            : "Composez des pages de ressources riches à partir de blocs validés. Pour une page simple d'un paragraphe, utilisez Services et pages."}
        </p>
      </header>

      {errorText && (
        <p role="alert" className="mt-6 border-l-4 border-ember-700 bg-paper-50 p-5 text-ink-900">
          {errorText}
        </p>
      )}
      {query.saved && (
        <output className="mt-6 block border-l-4 border-saffron-500 bg-paper-50 p-5 text-ink-900">
          {en ? "Saved." : "Enregistré."}
        </output>
      )}

      <div className="mt-10 grid gap-10 md:grid-cols-[1fr_2fr]">
        <div>
          <a className="inline-block py-3 font-semibold underline underline-offset-4" href={base}>
            {en ? "Create new" : "Ajouter une page"}
          </a>
          {error && (
            <p role="alert" className="mt-4 text-muted">
              {en ? "Unable to load pages." : "Impossible de charger les pages."}
            </p>
          )}
          {data?.map((p) => (
            <a
              className="block border-t border-paper-200 py-3 text-ink-900 hover:text-ember-700 hover:underline underline-offset-4"
              key={p.id}
              href={`${base}?edit=${p.id}`}
              aria-current={row?.id === p.id ? "page" : undefined}
            >
              <span className="font-medium">{p.title}</span>
              <span className="ml-2 text-xs uppercase tracking-[0.1em] text-muted">
                {p.locale} · {p.status}
              </span>
            </a>
          ))}
        </div>

        <PageEditor
          key={row ? row.id + row.updated_at : "new"}
          action={save.bind(null, en)}
          en={en}
          initial={defaults.blocks}
          initialLocale={defaults.locale}
        >
          {row && (
            <>
              <input type="hidden" name="id" value={row.id} />
              <input type="hidden" name="updated_at" value={row.updated_at} />
            </>
          )}
          {!row && (
            <>
              <label className="block">
                {en
                  ? "URL slug (lowercase, digits, hyphens)"
                  : "Identifiant URL (minuscules, chiffres, traits d'union)"}
                <input
                  className={field}
                  name="slug"
                  required
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  maxLength={100}
                  defaultValue={defaults.slug}
                />
              </label>
              <label className="block">
                {en ? "Language" : "Langue"}
                <select name="locale" className={field} defaultValue={defaults.locale}>
                  <option value="fr">fr</option>
                  <option value="en">en</option>
                </select>
              </label>
            </>
          )}
          {row && (
            <p className="text-sm text-muted">
              <span className="font-semibold text-ink-900">{row.slug}</span> ({row.locale})
            </p>
          )}
          <label className="block">
            {en ? "Title" : "Titre"}
            <input
              className={field}
              name="title"
              required
              maxLength={180}
              defaultValue={defaults.title}
            />
          </label>
          <label className="block">
            {en ? "Visibility" : "Visibilité"}
            <select className={field} name="status" defaultValue={defaults.status}>
              <option value="draft">{en ? "Draft" : "Brouillon"}</option>
              <option value="published">{en ? "Publish now" : "Publier maintenant"}</option>
              <option value="archived">{en ? "Archive" : "Archiver"}</option>
            </select>
          </label>
        </PageEditor>
      </div>
    </article>
  );
}
