"use client";

import { useState } from "react";
import { MediaPicker } from "./media-picker";

export function BoardPhotoField({
  en,
  locale,
  initialId,
  initialAlt,
}: {
  en: boolean;
  locale: string;
  initialId: string | null;
  initialAlt: string | null;
}) {
  const [photoId, setPhotoId] = useState(initialId ?? "");
  const [alt, setAlt] = useState(initialAlt ?? "");
  return (
    <div className="space-y-3">
      <input type="hidden" name="photo_id" value={photoId} />
      {photoId && (
        <div className="flex items-start gap-3">
          <img
            src={`/api/media/${photoId}.webp`}
            alt={alt || (en ? "Selected portrait" : "Portrait sélectionné")}
            className="aspect-square w-24 rounded-md border border-fog-700 object-cover"
          />
          <button
            type="button"
            className="text-sm underline"
            onClick={() => {
              setPhotoId("");
              setAlt("");
            }}
          >
            {en ? "Remove photo" : "Retirer la photo"}
          </button>
        </div>
      )}
      <MediaPicker
        en={en}
        locale={locale}
        choose={(_src, pickedAlt, id) => {
          setPhotoId(id);
          setAlt(pickedAlt);
        }}
      />
    </div>
  );
}
