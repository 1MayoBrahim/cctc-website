"use client";
import { type Block, pageBlocks, block as schema } from "@/lib/catalog";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { type ReactNode, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { BlockFields } from "./block-fields";
import { Blocks } from "./blocks";
import { MediaPicker } from "./media-picker";

const templates: Block[] = [
  { type: "prose", text: "" },
  { type: "heading", level: 2, text: "" },
  { type: "callout", tone: "info", title: "", body: "" },
  { type: "linkGrid", items: [{ title: "", href: "" }] },
  { type: "media", src: "", alt: "" },
];
const button =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-paper-200 bg-paper-50 px-3 text-sm font-medium hover:border-ember-700 disabled:opacity-40";
function parse(raw: string) {
  try {
    return pageBlocks.safeParse(JSON.parse(raw));
  } catch {
    return null;
  }
}
function Save({ en }: { en: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-full bg-ember-700 px-7 py-3 font-semibold text-white hover:bg-ink-950 disabled:opacity-60"
    >
      {pending ? (en ? "Saving…" : "Enregistrement…") : en ? "Save" : "Enregistrer"}
    </button>
  );
}
export function PageEditor({
  en,
  initial,
  initialLocale,
  action,
  children,
}: {
  en: boolean;
  initial: string;
  initialLocale: string;
  action: (form: FormData) => Promise<void>;
  children: ReactNode;
}) {
  const [locale, setLocale] = useState(initialLocale);
  const names = en
    ? {
        prose: "paragraph",
        heading: "heading",
        callout: "callout",
        linkGrid: "link grid",
        media: "image",
      }
    : {
        prose: "un paragraphe",
        heading: "un titre",
        callout: "un encadré",
        linkGrid: "une grille de liens",
        media: "une image",
      };
  const [source, setSource] = useState<string | null>(() =>
    initial && !parse(initial)?.success && initial !== "[]" ? initial : null,
  );
  const [rows, setRows] = useState(() => {
    const parsed = parse(initial);
    return (parsed?.success ? parsed.data : []).map((block, id) => ({ block, id }));
  });
  const serial = useRef(rows.length);
  const [deleted, setDeleted] = useState<{ index: number; row: (typeof rows)[number] } | null>(
    null,
  );
  const [attempt, setAttempt] = useState(false);
  const visual = rows.length
    ? JSON.stringify(
        rows.map((r) => r.block),
        null,
        2,
      )
    : "";
  const raw = source ?? visual;
  const result = parse(raw);
  const valid = result?.success;
  const preview = result?.success
    ? result.data
    : source === null
      ? rows.flatMap(({ block }) => {
          const p = schema.safeParse(block);
          return p.success ? [p.data] : [];
        })
      : [];
  const issue = result?.error?.issues[0]?.path[0];
  const message = !raw.trim()
    ? en
      ? "Add at least one block."
      : "Ajoutez au moins un bloc."
    : !result
      ? en
        ? "Invalid JSON. Check the syntax."
        : "JSON invalide. Vérifiez la syntaxe."
      : typeof issue === "number"
        ? `${(en ? "Check the fields in block " : "Vérifiez les champs du bloc ") + (issue + 1)}.`
        : en
          ? "Use 1 to 40 valid blocks."
          : "Utilisez de 1 à 40 blocs valides.";
  function toggle() {
    if (source === null) {
      setSource(raw);
    } else if (source === visual) {
      setSource(null);
    } else {
      if (source.trim() && !valid) {
        setAttempt(true);
        return;
      }
      setDeleted(null);
      setRows(
        (result?.success ? result.data : []).map((block) => ({ block, id: serial.current++ })),
      );
      setSource(null);
    }
    setAttempt(false);
  }
  function move(i: number, delta: number) {
    const copy = rows.slice();
    copy.splice(i + delta, 0, ...copy.splice(i, 1));
    setRows(copy);
  }
  return (
    <form
      className="min-w-0 space-y-5"
      action={action}
      onChange={(e) => {
        const field = e.target;
        if (field instanceof HTMLSelectElement && field.name === "locale") setLocale(field.value);
      }}
      onSubmit={(e) => {
        if (!valid) {
          e.preventDefault();
          setAttempt(true);
        }
      }}
    >
      {children}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-paper-200 pt-6">
        <h2 className="text-3xl">{en ? "Page content" : "Contenu de la page"}</h2>
        <button className="min-h-11 text-sm underline" type="button" onClick={toggle}>
          {source === null
            ? en
              ? "Edit JSON"
              : "Modifier le JSON"
            : en
              ? "Visual editor"
              : "Éditeur visuel"}
        </button>
      </div>
      {source !== null ? (
        <label className="block">
          {en ? "Blocks (JSON)" : "Blocs (JSON)"}
          <textarea
            name="blocks"
            className="mt-2 w-full rounded-md border bg-white p-3 font-mono text-sm"
            rows={16}
            value={source}
            onChange={(e) => setSource(e.target.value)}
          />
        </label>
      ) : (
        <>
          <input name="blocks" type="hidden" value={raw} />
          {rows.map(({ block, id }, i) => (
            <fieldset
              key={id}
              className="min-w-0 space-y-4 rounded-xl border border-paper-200 bg-paper-50 p-4 sm:p-6"
            >
              <legend className="sr-only">
                {en ? "Block " : "Bloc "}
                {i + 1}
              </legend>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold">
                  {i + 1} · {names[block.type]}
                </span>
                <div className="flex gap-1">
                  {([-1, 1] as const).map((delta) => (
                    <button
                      type="button"
                      className={button}
                      key={delta}
                      disabled={!rows[i + delta]}
                      aria-label={
                        en
                          ? `Move block ${i + 1}${delta < 0 ? " up" : " down"}`
                          : `${delta < 0 ? "Monter" : "Descendre"} le bloc ${i + 1}`
                      }
                      onClick={() => move(i, delta)}
                    >
                      {delta < 0 ? <ArrowUp size={16} /> : <ArrowDown size={16} />}
                    </button>
                  ))}
                  <button
                    type="button"
                    className={`${button} text-ember-700`}
                    aria-label={(en ? "Remove block " : "Supprimer le bloc ") + (i + 1)}
                    onClick={() => {
                      setDeleted({ index: i, row: { block, id } });
                      setRows(rows.filter((r) => r.id !== id));
                    }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              {block.type === "media" && (
                <MediaPicker
                  en={en}
                  locale={locale}
                  choose={(src, alt) =>
                    setRows(
                      rows.map((r) => (r.id === id ? { id, block: { ...block, src, alt } } : r)),
                    )
                  }
                />
              )}
              <BlockFields
                en={en}
                block={block}
                onChange={(next) =>
                  setRows(rows.map((r) => (r.id === id ? { id, block: next } : r)))
                }
              />
            </fieldset>
          ))}
          {deleted && (
            <button
              className="underline"
              type="button"
              disabled={rows.length >= 40}
              onClick={() => {
                const copy = rows.slice();
                copy.splice(deleted.index, 0, deleted.row);
                setRows(copy);
                setDeleted(null);
              }}
            >
              {en ? "Undo removal" : "Annuler la suppression"}
            </button>
          )}
          <div className="flex flex-wrap gap-2">
            {templates.map((block) => (
              <button
                key={block.type}
                className={button}
                disabled={rows.length >= 40}
                type="button"
                onClick={() => setRows([...rows, { id: serial.current++, block }])}
              >
                <Plus size={16} aria-hidden="true" />
                {en ? "Add " : "Ajouter "}
                {names[block.type]}
              </button>
            ))}
          </div>
        </>
      )}
      {!valid && (attempt || raw) && (
        <p role={attempt ? "alert" : "status"} className="text-ember-700">
          {message}
        </p>
      )}
      <section className="space-y-5 rounded-xl border border-paper-200 bg-white p-5 [overflow-wrap:anywhere]">
        <h2 className="border-b border-paper-200 pb-3 text-2xl">
          {en ? "Live preview" : "Aperçu en direct"}
        </h2>
        {preview.length ? (
          <div>
            <Blocks preview blocks={preview} />
          </div>
        ) : (
          <p className="text-muted">
            {en ? "Completed blocks appear here." : "Les blocs remplis apparaîtront ici."}
          </p>
        )}
      </section>
      <Save en={en} />
    </form>
  );
}
