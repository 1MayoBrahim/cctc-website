"use client";
import { listImages } from "@/lib/media-picker";
import Image from "next/image";
import { useState } from "react";
type Results = Awaited<ReturnType<typeof listImages>>;
export function MediaPicker({
  en,
  locale,
  choose,
}: { en: boolean; locale: string; choose: (src: string, alt: string, id: string) => void }) {
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(0);
  const [data, setData] = useState<Results>(null);
  const [loading, setLoading] = useState(false);
  async function show(n: number) {
    setOpen(true);
    setLoading(true);
    setPage(n);
    try {
      setData(await listImages(n));
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }
  return (
    <div className="space-y-3">
      <button
        className="rounded-full bg-ink-950 px-5 py-3 text-sm font-medium text-white"
        type="button"
        aria-expanded={open}
        disabled={loading}
        onClick={() => (open ? setOpen(false) : show(0))}
      >
        {open
          ? en
            ? "Close library"
            : "Fermer la médiathèque"
          : en
            ? "Choose from library"
            : "Choisir dans la médiathèque"}
      </button>
      {open &&
        (loading ? (
          <output>{en ? "Loading…" : "Chargement…"}</output>
        ) : !data ? (
          <p role="alert">{en ? "Unable to load images." : "Chargement impossible."}</p>
        ) : (
          <>
            {!data.items.length && (
              <p>
                {en
                  ? "Publish an image in the media library to select it here."
                  : "Publiez une image dans la médiathèque pour la sélectionner ici."}
              </p>
            )}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {data.items.map((item) => {
                const src = `/api/media/${item.id}.webp`;
                return (
                  <button
                    type="button"
                    className="min-w-0 rounded-lg border border-paper-200 bg-white p-2 text-left text-sm hover:border-ember-700 [overflow-wrap:anywhere]"
                    key={item.id}
                    onClick={() => {
                      choose(src, locale === "en" ? item.alt_en : item.alt_fr, item.id);
                      setOpen(false);
                    }}
                  >
                    <Image
                      src={src}
                      unoptimized
                      width={200}
                      height={140}
                      alt=""
                      className="mb-2 aspect-[4/3] w-full rounded object-cover"
                    />
                    <strong>{item.title}</strong>
                    <span className="block text-muted">{item.folder}</span>
                  </button>
                );
              })}
            </div>
            <div className="flex gap-5 underline">
              {page > 0 && (
                <button type="button" onClick={() => show(page - 1)}>
                  {en ? "Previous" : "Précédent"}
                </button>
              )}
              {data.more && (
                <button type="button" onClick={() => show(page + 1)}>
                  {en ? "Next" : "Suivant"}
                </button>
              )}
            </div>
          </>
        ))}
    </div>
  );
}
