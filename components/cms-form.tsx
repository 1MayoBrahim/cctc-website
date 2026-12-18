"use client";

import { save } from "@/app/[locale]/studio/contenu/actions";
import { type Collection, type SaveError, wallClock } from "@/lib/cms";
import type { Topic } from "@/lib/editorial";
import { useState, useTransition } from "react";
import { MediaPicker } from "./media-picker";

export type Editing = {
  id: string;
  updated_at: string;
  status: string;
  slug: string;
  locale?: string;
  title?: string;
  category_id?: string | null;
  featured_image_id?: string | null;
  excerpt?: string | null;
  body_mdx?: string | null;
  title_fr?: string;
  title_en?: string | null;
  description_fr?: string | null;
  description_en?: string | null;
  capacity?: number | null;
  starts_at?: string;
  ends_at?: string;
  location?: unknown;
};

const field =
  "mt-2 block w-full min-w-0 rounded-md border border-fog-700 bg-paper-50 p-3 text-base font-normal";
export function CmsForm({
  locale,
  kind,
  row,
  categories,
}: { locale: string; kind: Collection; row: Editing | null; categories: Topic[] | null }) {
  const en = locale === "en";
  const [language, setLanguage] = useState(row?.locale ?? locale);
  const [photo, setPhoto] = useState(row?.featured_image_id ?? "");
  const [error, setError] = useState<SaveError | null>(null);
  const [pending, start] = useTransition();
  const errors: Record<SaveError, string> = en
    ? {
        invalid: "Check the required fields and URL format.",
        body: "Add the article text before publishing (up to 60,000 characters).",
        time: "Enter a valid end time after the start. Avoid skipped or repeated hours at daylight saving changes.",
        duplicate: "This URL is already in use. Choose another.",
        conflict: "Another editor changed this entry. Copy your work before reloading.",
        failed: "Unable to save. Please try again.",
      }
    : {
        invalid: "Vérifiez les champs obligatoires et le format de l’adresse.",
        body: "Ajoutez le texte de l’article avant publication (60 000 caractères maximum).",
        time: "La fin doit suivre le début. Évitez les heures sautées ou répétées lors du changement d’heure.",
        duplicate: "Cette adresse est déjà utilisée. Choisissez-en une autre.",
        conflict:
          "Une autre personne a modifié ce contenu. Copiez vos modifications avant de recharger la page.",
        failed: "Impossible d’enregistrer. Veuillez réessayer.",
      };
  const event = kind === "events";
  return (
    <form
      method="post"
      className="mt-7 space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
        if (!data.has("status")) return;
        setError(null);
        start(async () => {
          setError(await save(locale, data));
        });
      }}
    >
      <noscript>
        {en
          ? "Enable JavaScript to save changes."
          : "Activez JavaScript pour enregistrer les modifications."}
      </noscript>
      {/* Enter in a text field must never implicitly unpublish a live article. */}
      <button type="submit" disabled hidden>
        {en ? "Choose an action" : "Choisir une action"}
      </button>
      <input type="hidden" name="kind" value={kind} />
      {row && (
        <>
          <input type="hidden" name="id" value={row.id} />
          <input type="hidden" name="updated_at" value={row.updated_at} />
        </>
      )}
      <label className="block font-medium">
        {en ? "URL slug" : "Identifiant de l’adresse URL"}
        <input
          className={field}
          name="slug"
          required
          maxLength={140}
          defaultValue={row?.slug}
          aria-describedby="slug-help"
        />
      </label>
      <p className="text-sm text-muted" id="slug-help">
        {en
          ? "Letters, numbers, hyphens and underscores only."
          : "Lettres, chiffres, traits d’union et tirets bas uniquement."}{" "}
        {row &&
          (en
            ? "Changing the URL or language breaks existing links."
            : "Modifier l’adresse ou la langue brise les liens existants.")}
      </p>
      {event ? (
        <>
          <div className="grid gap-6 md:grid-cols-2">
            <label>
              {en ? "French title" : "Titre en français"}
              <input
                className={field}
                name="title_fr"
                lang="fr"
                required
                maxLength={180}
                defaultValue={row?.title_fr}
              />
            </label>
            <label>
              {en ? "English title (optional)" : "Titre en anglais (facultatif)"}
              <input
                className={field}
                lang="en"
                name="title_en"
                maxLength={180}
                defaultValue={row?.title_en ?? ""}
              />
            </label>
          </div>
          <label className="block">
            {en
              ? "Seats (leave blank for unlimited)"
              : "Places (laisser vide pour un nombre illimit\u00e9)"}
            <input
              className={field}
              type="number"
              name="capacity"
              min={1}
              max={2147483647}
              defaultValue={row?.capacity ?? ""}
            />
          </label>
          <fieldset className="min-w-0">
            <legend className="font-medium">{en ? "Montréal time" : "Heure de Montréal"}</legend>
            <div className="mt-3 grid gap-6 md:grid-cols-2">
              <label className="min-w-0">
                {en ? "Start" : "Début"}
                <input
                  className={field}
                  type="datetime-local"
                  name="starts_at"
                  required
                  defaultValue={row?.starts_at ? wallClock(row.starts_at) : ""}
                />
              </label>
              <label className="min-w-0">
                {en ? "End" : "Fin"}
                <input
                  className={field}
                  type="datetime-local"
                  name="ends_at"
                  required
                  defaultValue={row?.ends_at ? wallClock(row.ends_at) : ""}
                />
              </label>
            </div>
          </fieldset>
          {row?.location && typeof row.location === "object" ? (
            <p>
              {en
                ? "The existing structured venue will be preserved."
                : "Les données structurées du lieu seront conservées."}
              <input type="hidden" name="location" value="" />
            </p>
          ) : (
            <label className="block">
              {en ? "Venue (optional)" : "Lieu (facultatif)"}
              <input
                className={field}
                name="location"
                maxLength={300}
                defaultValue={typeof row?.location === "string" ? row.location : ""}
              />
            </label>
          )}
          <label className="block">
            {en ? "French description" : "Description en français"}
            <textarea
              className={field}
              rows={6}
              maxLength={12000}
              name="description_fr"
              lang="fr"
              defaultValue={row?.description_fr ?? ""}
            />
          </label>
          <label className="block">
            {en ? "English description" : "Description en anglais"}
            <textarea
              className={field}
              rows={6}
              maxLength={12000}
              name="description_en"
              lang="en"
              defaultValue={row?.description_en ?? ""}
            />
          </label>
        </>
      ) : (
        <>
          <label className="block">
            {en ? "Article language" : "Langue de l’article"}
            <select
              className={field}
              name="locale"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option value="fr">Français</option>
              <option value="en">English</option>
            </select>
          </label>
          <label className="block">
            {en ? "Title" : "Titre"}
            <input
              className={field}
              name="title"
              required
              maxLength={180}
              defaultValue={row?.title}
            />
          </label>
          {categories?.length ? (
            <label className="block">
              {en ? "Category" : "Catégorie"}
              <select className={field} name="category_id" defaultValue={row?.category_id ?? ""}>
                <option value="">{en ? "Uncategorized" : "Sans catégorie"}</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {en ? c.name_en || c.name_fr : c.name_fr}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          <fieldset className="space-y-3">
            <legend className="font-medium">{en ? "Featured image" : "Image à la une"}</legend>
            <input type="hidden" name="featured_image_id" value={photo} />
            {photo && (
              <div className="flex flex-wrap items-center gap-4">
                <img
                  src={`/api/media/${photo}.webp`}
                  className="w-44 rounded-lg"
                  alt={en ? "Selected image" : "Image sélectionnée"}
                />
                <button className="underline py-3" type="button" onClick={() => setPhoto("")}>
                  {en ? "Remove image" : "Retirer l’image"}
                </button>
              </div>
            )}
            <MediaPicker en={en} locale={language} choose={(_src, _alt, id) => setPhoto(id)} />
          </fieldset>
          <label className="block">
            {en ? "Summary (optional)" : "Résumé (facultatif)"}
            <textarea
              className={field}
              name="excerpt"
              rows={3}
              maxLength={500}
              defaultValue={row?.excerpt ?? ""}
            />
          </label>
          <label className="block">
            {en ? "Article (plain text)" : "Article (texte brut)"}
            <textarea
              className={field}
              name="body_mdx"
              rows={12}
              maxLength={60000}
              defaultValue={row?.body_mdx ?? ""}
            />
          </label>
        </>
      )}
      {row?.status === "published" && (
        <p className="border-l-4 border-saffron-500 pl-4">
          {en
            ? "Saving a draft or archiving removes this entry from the public site."
            : "Le passage en brouillon ou l’archivage retire ce contenu du site public."}
        </p>
      )}
      {error && (
        <p role="alert" className="text-ember-700">
          {errors[error]}
        </p>
      )}
      <fieldset disabled={pending} className="flex min-w-0 flex-wrap gap-4 disabled:opacity-70">
        <button
          type="submit"
          name="status"
          value="draft"
          className="rounded-full border border-ink-950 px-5 py-3"
        >
          {en ? "Save draft" : "Enregistrer le brouillon"}
        </button>
        <button
          type="submit"
          name="status"
          value="published"
          className="rounded-full bg-ink-950 px-5 py-3 text-paper-50"
        >
          {en ? "Publish now" : "Publier maintenant"}
        </button>
        {row && row.status !== "archived" && (
          <button
            type="submit"
            name="status"
            value="archived"
            className="px-4 py-3 text-ember-700 underline"
          >
            {en ? "Archive" : "Archiver"}
          </button>
        )}
      </fieldset>
    </form>
  );
}
