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

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return (first + last).toUpperCase();
}

function Portrait({
  src,
  alt,
  name,
  priority,
}: {
  src: string | null;
  alt: string;
  name: string;
  priority?: boolean;
}) {
  if (src) {
    return (
      <img
        src={src}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding={priority ? "sync" : "async"}
        className="size-full object-cover transition duration-700 ease-[var(--ease-brand)] group-hover:scale-[1.04]"
      />
    );
  }
  return (
    <div
      aria-hidden="true"
      className="relative flex size-full items-center justify-center bg-ink-950 text-paper-50"
    >
      <span className="font-display text-[clamp(2.75rem,8vw,5.5rem)] leading-none tracking-tight">
        {initials(name)}
      </span>
      <span className="absolute inset-x-6 bottom-6 h-px bg-saffron-500" />
    </div>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-4 text-xs font-medium tracking-[0.2em] text-ember-700 uppercase">
      <span aria-hidden="true" className="h-px w-10 bg-saffron-500" />
      {children}
    </div>
  );
}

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
  const chair = rows[0];
  if (!chair) return null;
  const others = rows.slice(1);

  const resolvePortrait = (m: Row) => {
    const media = m.studio_media;
    const show = Boolean(media?.published && m.photo_id);
    const alt = media ? (en ? media.alt_en : media.alt_fr) : t.photoAlt(m.full_name);
    const src = show ? `/api/media/${m.photo_id}.webp` : null;
    return { src, alt };
  };

  const chairPortrait = resolvePortrait(chair);
  const chairRole = en ? chair.role_en : chair.role_fr;
  const chairBio = en ? chair.bio_en : chair.bio_fr;

  return (
    <section aria-label={t.heading} className="mt-16 md:mt-24">
      <Eyebrow>{en ? "Governance" : "Gouvernance"}</Eyebrow>
      <h2 className="mt-5 max-w-[22ch] text-balance font-display text-4xl text-ink-950 sm:text-5xl md:text-6xl">
        {t.heading}
      </h2>
      <p className="mt-6 max-w-[62ch] border-l-2 border-saffron-500 pl-5 text-lg text-fog-700">
        {t.intro}
      </p>

      <article className="mt-14 grid gap-10 md:mt-20 md:grid-cols-[minmax(0,24rem)_1fr] md:gap-14">
        <div className="group relative aspect-[4/5] overflow-hidden rounded-lg bg-paper-200 shadow-[0_30px_60px_-30px_rgba(11,24,48,0.35)]">
          <Portrait
            src={chairPortrait.src}
            alt={chairPortrait.alt}
            name={chair.full_name}
            priority
          />
          <span aria-hidden="true" className="absolute left-0 top-0 h-1 w-20 bg-saffron-500" />
        </div>
        <div className="flex flex-col justify-center">
          <p className="text-xs font-medium tracking-[0.2em] text-ember-700 uppercase">
            {chairRole}
          </p>
          <h3 className="mt-3 font-display text-4xl text-ink-950 sm:text-5xl">{chair.full_name}</h3>
          {chair.pronouns && <p className="mt-2 text-sm text-fog-700">{chair.pronouns}</p>}
          <p className="mt-6 max-w-[55ch] text-lg leading-relaxed text-ink-900">{chairBio}</p>
          {chair.email && (
            <a
              href={`mailto:${chair.email}`}
              className="mt-7 inline-flex items-center gap-2 self-start text-sm font-medium text-ink-950 underline decoration-saffron-500 decoration-2 underline-offset-4 transition hover:text-ember-700 hover:decoration-ember-700"
            >
              <Mail aria-hidden="true" size={16} />
              {en ? "Write to the chair" : "Écrire à la présidence"}
            </a>
          )}
        </div>
      </article>

      {others.length > 0 && (
        <>
          <div className="mt-20 md:mt-24">
            <Eyebrow>{en ? "Members" : "Membres"}</Eyebrow>
          </div>
          <ul className="mt-8 grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((m) => {
              const { src, alt } = resolvePortrait(m);
              const role = en ? m.role_en : m.role_fr;
              const bio = en ? m.bio_en : m.bio_fr;
              return (
                <li key={m.id} className="group">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-paper-200 shadow-[0_18px_40px_-28px_rgba(11,24,48,0.4)]">
                    <Portrait src={src} alt={alt} name={m.full_name} />
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-0 h-1 w-16 bg-saffron-500"
                    />
                  </div>
                  <div className="mt-5">
                    <p className="text-eyebrow font-medium tracking-[0.2em] text-ember-700 uppercase">
                      {role}
                    </p>
                    <h3 className="mt-2 font-display text-2xl text-ink-950 sm:text-3xl">
                      {m.full_name}
                    </h3>
                    {m.pronouns && <p className="mt-1 text-sm text-fog-700">{m.pronouns}</p>}
                  </div>
                  <p className="mt-4 text-base leading-relaxed text-fog-700">{bio}</p>
                  {m.email && (
                    <a
                      href={`mailto:${m.email}`}
                      aria-label={`${en ? "Email" : "Écrire à"} ${m.full_name}`}
                      className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-ink-950 underline decoration-saffron-500 decoration-2 underline-offset-4 transition hover:text-ember-700 hover:decoration-ember-700"
                    >
                      <Mail aria-hidden="true" size={16} />
                      {en ? "Email" : "Courriel"}
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
