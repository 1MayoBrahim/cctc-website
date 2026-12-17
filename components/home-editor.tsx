"use client";

import { MediaPicker } from "@/components/media-picker";
import { Performance } from "@/components/performance";
import type { HomeValues } from "@/lib/homepage";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { useFormStatus } from "react-dom";

type Props = {
  en: boolean;
  initial: HomeValues;
  initialAlt: string;
  defaults: { title: string; lead: string };
  action: (form: FormData) => Promise<void>;
};

function Publish({ en }: { en: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className="rounded-full bg-ember-700 px-6 py-3 font-medium text-paper-50 hover:bg-ink-950 disabled:cursor-wait"
    >
      {pending
        ? en
          ? "Publishing…"
          : "Publication…"
        : en
          ? "Publish homepage"
          : "Publier la page d’accueil"}
    </button>
  );
}

export function HomeEditor({ en, initial, initialAlt, defaults, action }: Props) {
  const [values, setValues] = useState(initial);
  const [alt, setAlt] = useState(initialAlt);
  const title = values.title.trim() || defaults.title;
  const lead = values.lead.trim() || defaults.lead;
  const path = values.featured_path.trim();
  const featured = values.featured_title.trim();
  const validPath = !path.includes("//") && /^\/(?!\/)[^\\\s]*$/.test(path);
  function field(
    name: Exclude<keyof HomeValues, "image_id">,
    label: string,
    maxLength: number,
    rows = 0,
    placeholder?: string,
  ) {
    const props = {
      name,
      maxLength,
      placeholder,
      value: values[name],
      className:
        "mt-2 block w-full rounded-md border border-fog-700 bg-paper-50 p-3 font-normal placeholder:text-muted",
      required: name === "featured_title" ? !!path : name === "featured_path" && !!featured,
    };
    return (
      <div>
        <div className="flex items-baseline justify-between gap-2">
          <label htmlFor={name} className="font-medium">
            {label}
          </label>
          <span className="text-sm tabular-nums text-muted">
            {values[name].length} / {maxLength}
          </span>
        </div>
        {rows ? (
          <textarea
            {...props}
            id={name}
            rows={rows}
            onChange={(e) => setValues({ ...values, [name]: e.target.value })}
          />
        ) : (
          <input
            {...props}
            id={name}
            pattern={name === "featured_path" ? String.raw`(?!.*//)/(?!/)[^\\\s]*` : undefined}
            aria-describedby={name === "featured_path" ? "path-help" : undefined}
            onChange={(e) => setValues({ ...values, [name]: e.target.value })}
          />
        )}
      </div>
    );
  }
  return (
    <div className="grid items-start gap-10 lg:grid-cols-2">
      <form action={action} className="min-w-0 space-y-7">
        <p className="text-muted">
          {en
            ? "Leave the title or welcome message blank to use the default text."
            : "Laissez le titre ou le message d’accueil vide pour utiliser le texte par défaut."}
        </p>
        {field("title", en ? "Title" : "Titre", 140, 0, defaults.title)}
        {field("lead", en ? "Welcome message" : "Message d’accueil", 500, 4, defaults.lead)}
        {field("announcement", en ? "Announcement" : "Annonce", 220, 3)}
        <fieldset className="min-w-0 space-y-4 border-t border-paper-200 pt-4">
          <legend className="pr-3 font-display text-2xl">
            {en ? "Homepage image" : "Image d’accueil"}
          </legend>
          <input type="hidden" name="image_id" value={values.image_id} />
          <MediaPicker
            en={en}
            locale={en ? "en" : "fr"}
            choose={(src, description) => {
              const id = /^\/api\/media\/([\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12})\.webp$/i.exec(
                src,
              )?.[1];
              if (id) {
                setValues({ ...values, image_id: id });
                setAlt(description);
              }
            }}
          />
          {values.image_id && (
            <button
              className="py-2 text-ember-700 underline underline-offset-4"
              type="button"
              onClick={() => {
                setValues({ ...values, image_id: "" });
                setAlt("");
              }}
            >
              {en ? "Use default image" : "Utiliser l’image par défaut"}
            </button>
          )}
        </fieldset>
        <fieldset className="min-w-0 space-y-4 border-t border-paper-200 pt-4">
          <legend className="pr-3 font-display text-2xl">
            {en ? "Featured link (optional)" : "Lien à la une (facultatif)"}
          </legend>
          <p id="path-help" className="text-sm text-muted">
            {en
              ? "Fill both fields or leave both blank. Use an internal path such as /en/services."
              : "Remplissez les deux champs ou laissez-les vides. Utilisez un chemin interne comme /services."}
          </p>
          {field("featured_title", en ? "Featured title" : "Titre à la une", 120)}
          {field(
            "featured_path",
            en ? "Featured path" : "Chemin à la une",
            300,
            0,
            en ? "/en/services" : "/services",
          )}
        </fieldset>
        <div className="flex flex-wrap gap-4">
          <Publish en={en} />
          <button
            type="button"
            className="py-3 underline underline-offset-4"
            onClick={() => {
              setValues({
                title: "",
                lead: "",
                announcement: "",
                image_id: "",
                featured_title: "",
                featured_path: "",
              });
              setAlt("");
            }}
          >
            {en ? "Restore defaults" : "Rétablir les valeurs par défaut"}
          </button>
        </div>
        <p className="text-sm text-muted">
          {en
            ? "Changes, including restored defaults, only go live when you publish."
            : "Les modifications, y compris le rétablissement des valeurs par défaut, prennent effet à la publication."}
        </p>
      </form>
      <section className="min-w-0 [overflow-wrap:anywhere] rounded-2xl border border-paper-200 bg-paper-50 p-5 md:p-8 lg:sticky lg:top-5">
        <h2 className="mb-6 text-2xl">{en ? "Live preview" : "Aperçu en direct"}</h2>
        {values.announcement.trim() && (
          <p className="mb-6 border-l-4 border-saffron-500 bg-paper-100 p-4">
            {values.announcement}
          </p>
        )}
        <h3 className="text-balance text-3xl text-ink-950 md:text-4xl">{title}</h3>
        <p className="mt-4 text-lg text-muted">{lead}</p>
        {featured && validPath && (
          <p className="mt-5 flex items-center gap-2 font-medium text-ember-700">
            {featured}
            <ArrowUpRight size={18} aria-hidden="true" />
          </p>
        )}
        <div className="mx-auto mt-9 max-w-[18rem] px-3">
          <Performance
            english={en}
            image={values.image_id ? { id: values.image_id, alt } : undefined}
          />
        </div>
      </section>
    </div>
  );
}
