import { Folder, Globe, Lock, Upload } from "lucide-react";
import Image from "next/image";

export type LibraryImage = {
  id: string;
  title: string;
  folder: string;
  alt_fr: string;
  alt_en: string;
  published: boolean;
};

const control =
  "mt-2 w-full min-w-0 rounded-md border border-fog-700 bg-paper-50 p-3 text-base font-normal";

function MediaForm({ en, item }: { en: boolean; item?: LibraryImage }) {
  return (
    <form
      action="/api/studio/media"
      method="post"
      encType="multipart/form-data"
      className="mt-5 space-y-5"
    >
      <input name="locale" type="hidden" value={en ? "en" : "fr"} />
      {item ? (
        <input name="id" type="hidden" value={item.id} />
      ) : (
        <>
          <label className="block font-medium">
            {en ? "Image file" : "Fichier image"}
            <input
              className={`${control} file:mr-3 file:rounded-full file:bg-ink-950 file:px-3 file:py-2 file:text-sm file:text-paper-50`}
              name="file"
              type="file"
              required
              accept="image/jpeg,image/png,image/webp"
              aria-describedby="image-limits"
            />
          </label>
          <p id="image-limits" className="text-sm text-muted">
            {en
              ? "JPEG, PNG or WebP. Maximum file size of 5 MiB."
              : "JPEG, PNG ou WebP. Taille maximale de 5 Mio."}
          </p>
        </>
      )}
      <div className={item ? "space-y-4" : "grid gap-5 md:grid-cols-2"}>
        <label className="block min-w-0 font-medium">
          {en ? "Title" : "Titre"}
          <input
            className={control}
            name="title"
            required
            minLength={1}
            maxLength={120}
            defaultValue={item?.title}
          />
        </label>
        <label className="block min-w-0 font-medium">
          {en ? "Folder" : "Dossier"}
          <input
            className={control}
            name="folder"
            required
            minLength={1}
            maxLength={60}
            defaultValue={item?.folder}
          />
        </label>
        <label className="block min-w-0 font-medium">
          {en ? "Alternative text in French" : "Texte alternatif en français"}
          <textarea
            className={control}
            name="alt_fr"
            lang="fr"
            required
            minLength={1}
            maxLength={300}
            defaultValue={item?.alt_fr}
            rows={3}
          />
        </label>
        <label className="block min-w-0 font-medium">
          {en ? "Alternative text in English" : "Texte alternatif en anglais"}
          <textarea
            className={control}
            name="alt_en"
            lang="en"
            required
            minLength={1}
            maxLength={300}
            defaultValue={item?.alt_en}
            rows={3}
          />
        </label>
      </div>
      <label className="flex cursor-pointer items-start gap-3 rounded-md bg-paper-100 p-4">
        <input
          className="mt-1 size-5 shrink-0 accent-ink-950"
          type="checkbox"
          name="published"
          value="on"
          defaultChecked={item?.published ?? false}
        />
        <span>
          {en
            ? "Publish this image. I confirm that CCTC has permission to share it publicly."
            : "Publier cette image. Je confirme que le CCTC a l’autorisation de la diffuser publiquement."}
        </span>
      </label>
      {item?.published && (
        <p className="text-sm text-muted">
          {en
            ? "Making this image private hides it on public pages that use it."
            : "Rendre cette image privée la masque sur les pages publiques qui l’utilisent."}
        </p>
      )}
      <button
        type="submit"
        className="inline-flex items-center gap-2 rounded-full bg-ink-950 px-5 py-3 font-medium text-paper-50 hover:bg-ember-700"
      >
        {!item && <Upload size={18} aria-hidden="true" />}
        {item
          ? en
            ? "Save changes"
            : "Enregistrer les modifications"
          : en
            ? "Upload image"
            : "Téléverser l’image"}
      </button>
    </form>
  );
}

export function UploadImage({ en }: { en: boolean }) {
  return (
    <details className="rounded-xl border border-paper-200 bg-paper-50 p-5 md:p-7">
      <summary className="cursor-pointer py-2 font-medium text-ember-700 underline-offset-4 hover:underline">
        {en ? "Add an image" : "Ajouter une image"}
      </summary>
      <MediaForm en={en} />
    </details>
  );
}

export function MediaLibrary({ en, items }: { en: boolean; items: LibraryImage[] }) {
  return (
    <ul className="grid items-start gap-6 md:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <li key={item.id} className="min-w-0 rounded-xl border border-paper-200 bg-paper-50">
          <div className="relative aspect-[4/3] overflow-hidden rounded-t-xl bg-paper-200">
            <Image
              unoptimized
              fill
              className="object-contain"
              src={`/api/media/${item.id}.webp`}
              alt={en ? item.alt_en : item.alt_fr}
            />
          </div>
          <div className="space-y-4 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
              <span className="inline-flex min-w-0 items-center gap-2">
                <Folder size={16} className="shrink-0" aria-hidden="true" />
                {item.folder}
              </span>
              <span className="inline-flex items-center gap-2 rounded-full bg-paper-200 px-3 py-1 text-ink-950">
                {item.published ? (
                  <Globe aria-hidden="true" size={14} />
                ) : (
                  <Lock aria-hidden="true" size={14} />
                )}
                {item.published ? (en ? "Published" : "Publiée") : en ? "Private" : "Privée"}
              </span>
            </div>
            <h3 className="text-2xl">{item.title}</h3>
            <details className="border-t border-paper-200 pt-2">
              <summary className="cursor-pointer py-2 text-sm font-medium underline underline-offset-4">
                {en ? "Edit details" : "Modifier les détails"}
                <span className="sr-only"> · {item.title}</span>
              </summary>
              <MediaForm en={en} item={item} />
            </details>
          </div>
        </li>
      ))}
    </ul>
  );
}
