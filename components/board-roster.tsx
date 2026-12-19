import "server-only";
import { boardLabels } from "@/lib/board";
import { createClient } from "@/lib/supabase/server";
import { Mail } from "lucide-react";

type Media = {
  id: string;
  published: boolean;
  alt_fr: string;
  alt_en: string;
} | null;

type Row = {
  id: string;
  full_name: string;
  pronouns: string | null;
  role_fr: string;
  role_en: string;
  bio_fr: string;
  bio_en: string;
  email: string | null;
  photo_id: string | null;
  studio_media: Media;
};

export async function BoardRoster({ locale }: { locale: string }) {
  const en = locale === "en";
  const db = await createClient();
  const { data, error } = await db
    .from("board_members")
    .select(
      "id,full_name,pronouns,role_fr,role_en,bio_fr,bio_en,email,photo_id,studio_media(id,published,alt_fr,alt_en)",
    )
    .eq("status", "published")
    .or(`published_at.is.null,published_at.lte.${new Date().toISOString()}`)
    .order("order_index")
    .order("full_name");
  if (error || !data?.length) return null;
  const t = boardLabels(en);
  const rows = data as unknown as Row[];
  return (
    <section aria-label={t.heading} className="mt-14 border-t border-paper-200 pt-12 md:mt-20">
      <h2 className="text-balance text-3xl text-ink-950 md:text-4xl">{t.heading}</h2>
      <p className="mt-4 max-w-[60ch] text-lg text-muted">{t.intro}</p>
      <ul className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((m) => {
          const role = en ? m.role_en : m.role_fr;
          const bio = en ? m.bio_en : m.bio_fr;
          const media = m.studio_media;
          const showPhoto = Boolean(media?.published && m.photo_id);
          const alt = media ? (en ? media.alt_en : media.alt_fr) : t.photoAlt(m.full_name);
          return (
            <li key={m.id} className="space-y-4">
              <div className="aspect-square overflow-hidden rounded-tr-[3rem] rounded-bl-[1.5rem] bg-ink-950/5">
                {showPhoto ? (
                  <img
                    src={`/api/media/${m.photo_id}.webp`}
                    alt={alt}
                    className="size-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <svg viewBox="0 0 200 200" className="size-full" aria-hidden="true">
                    <rect width="200" height="200" fill="#143549" />
                    <circle cx="100" cy="82" r="38" fill="#f5ce79" />
                    <path d="M26 200 Q100 118 174 200Z" fill="#f5ce79" />
                  </svg>
                )}
              </div>
              <div>
                <h3 className="text-2xl text-ink-950">{m.full_name}</h3>
                {m.pronouns && <p className="text-sm text-muted">{m.pronouns}</p>}
                <p className="mt-1 text-sm font-medium tracking-wide text-ember-700 uppercase">
                  {role}
                </p>
              </div>
              <p className="text-base text-muted">{bio}</p>
              {m.email && (
                <a
                  href={`mailto:${m.email}`}
                  className="inline-flex items-center gap-2 text-sm font-medium text-ink-950 underline underline-offset-4 hover:text-ember-700"
                >
                  <Mail aria-hidden="true" size={16} />
                  {m.email}
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
