"use client";

import type { Block } from "@/lib/catalog";

const control =
  "mt-1 block min-w-0 w-full rounded-md border border-fog-700 bg-paper-50 p-3 text-base font-normal";

type Props = {
  block: Block;
  onChange: (block: Block) => void;
  en: boolean;
};

export function BlockFields({ block, onChange, en }: Props) {
  function field(
    label: string,
    value: string,
    maxLength: number,
    change: (next: string) => void,
    rows = 0,
    required = true,
    placeholder?: string,
  ) {
    const props = { className: control, value, maxLength, required, placeholder };
    return rows ? (
      <label className="block min-w-0 font-medium">
        {label}
        <textarea {...props} rows={rows} onChange={(e) => change(e.target.value)} />
      </label>
    ) : (
      <label className="block min-w-0 font-medium">
        {label}
        <input {...props} onChange={(e) => change(e.target.value)} />
      </label>
    );
  }
  switch (block.type) {
    case "prose":
      return field(
        en ? "Text" : "Texte",
        block.text,
        20000,
        (text) => onChange({ ...block, text }),
        8,
      );
    case "heading":
      return (
        <div className="grid gap-4 sm:grid-cols-[8rem_1fr]">
          <label className="block font-medium">
            {en ? "Level" : "Niveau"}
            <select
              className={control}
              value={block.level}
              onChange={(e) => onChange({ ...block, level: e.target.value === "2" ? 2 : 3 })}
            >
              <option value={2}>H2</option>
              <option value={3}>H3</option>
            </select>
          </label>
          {field(en ? "Heading" : "Titre", block.text, 200, (text) => onChange({ ...block, text }))}
        </div>
      );
    case "callout":
      return (
        <div className="space-y-4">
          <label className="block font-medium">
            {en ? "Tone" : "Ton"}
            <select
              className={control}
              value={block.tone}
              onChange={(e) => onChange({ ...block, tone: e.target.value as typeof block.tone })}
            >
              <option value="info">Information</option>
              <option value="success">{en ? "Success" : "Succès"}</option>
              <option value="warning">{en ? "Warning" : "Avertissement"}</option>
            </select>
          </label>
          {field(en ? "Title" : "Titre", block.title, 200, (title) =>
            onChange({ ...block, title }),
          )}
          {field(
            en ? "Message" : "Message",
            block.body,
            2000,
            (body) => onChange({ ...block, body }),
            4,
          )}
        </div>
      );
    case "media":
      return (
        <div className="space-y-4">
          {field(
            en ? "Image path" : "Chemin de l’image",
            block.src,
            500,
            (src) => onChange({ ...block, src }),
            0,
            true,
            "/images/photo.webp",
          )}
          {field(en ? "Alternative text" : "Texte alternatif", block.alt, 300, (alt) =>
            onChange({ ...block, alt }),
          )}
          {field(
            en ? "Caption (optional)" : "Légende (facultatif)",
            block.caption ?? "",
            300,
            (caption) => onChange({ ...block, caption }),
            0,
            false,
          )}
        </div>
      );
    case "linkGrid":
      return (
        <div className="space-y-4">
          {block.items.map((item, index) => {
            const update = (patch: Partial<typeof item>) =>
              onChange({
                ...block,
                items: block.items.map((entry, i) =>
                  i === index ? { ...entry, ...patch } : entry,
                ),
              });
            const label = `${en ? "Link" : "Lien"} ${index + 1}`;
            return (
              <fieldset
                key={label}
                className="min-w-0 space-y-3 rounded-lg border border-fog-500 p-4"
              >
                <legend className="px-2 font-semibold">{label}</legend>
                {field(en ? "Link title" : "Titre du lien", item.title, 200, (title) =>
                  update({ title }),
                )}
                {field(
                  en ? "Destination" : "Destination",
                  item.href,
                  500,
                  (href) => update({ href }),
                  0,
                  true,
                  "/services",
                )}
                {field(
                  en ? "Description (optional)" : "Description (facultatif)",
                  item.description ?? "",
                  500,
                  (description) => update({ description }),
                  3,
                  false,
                )}
                <button
                  type="button"
                  disabled={block.items.length <= 1}
                  className="py-2 text-ember-700 underline disabled:opacity-50"
                  onClick={() =>
                    onChange({ ...block, items: block.items.filter((_, i) => i !== index) })
                  }
                >
                  {en ? "Remove link" : "Retirer le lien"}
                  <span className="sr-only"> {index + 1}</span>
                </button>
              </fieldset>
            );
          })}
          <button
            type="button"
            disabled={block.items.length >= 12}
            className="rounded-full border border-ink-950 px-5 py-3 disabled:opacity-50"
            onClick={() => onChange({ ...block, items: [...block.items, { title: "", href: "" }] })}
          >
            {en ? "Add link" : "Ajouter un lien"}
          </button>
        </div>
      );
  }
}
