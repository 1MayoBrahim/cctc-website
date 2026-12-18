import "server-only";
import { createClient } from "@/lib/supabase/server";
import { cache } from "react";
import { z } from "zod";

export type Collection = "evenements" | "blog";
const date = z.string().datetime({ offset: true });
const common = z.object({
  slug: z.string().regex(/^[\p{L}\p{N}_-]+$/u),
  published_at: date,
});
const event = common.extend({
  title_fr: z.string(),
  title_en: z.string().nullable(),
  description_fr: z.string().nullable(),
  description_en: z.string().nullable(),
  starts_at: date,
  ends_at: date,
  location: z.unknown(),
});
const topic = z.object({
  id: z.string().uuid(),
  slug: common.shape.slug,
  name_fr: z.string(),
  name_en: z.string().nullable(),
});
export type Topic = z.infer<typeof topic>;
export const topics = cache(async () => {
  const db = await createClient();
  const { data } = await db.from("post_categories").select("id,slug,name_fr,name_en").order("slug");
  const parsed = topic.array().safeParse(data);
  return parsed.success ? parsed.data : null;
});
const post = common.extend({
  post_categories: topic.nullish(),
  studio_media: z
    .object({
      id: z.string().uuid(),
      published: z.boolean(),
      alt_en: z.string(),
      alt_fr: z.string(),
    })
    .nullish(),
  title: z.string(),
  excerpt: z.string().nullable(),
  body_mdx: z.string().nullish(),
});

function venue(location: unknown) {
  if (typeof location === "string") return location;
  if (!location || typeof location !== "object") return null;
  const { name, address, city } = location as Record<string, unknown>;
  return [name, address, city].filter((v) => typeof v === "string" && v.trim()).join(", ");
}

export const pageSize = 12;
export const readEditorial = cache(
  async (
    collection: Collection,
    locale: string,
    slug: string | undefined,
    page: number,
    categoryId?: string,
  ) => {
    if (slug !== undefined && !common.shape.slug.safeParse(slug).success) return [];
    const db = await createClient();
    const now = new Date().toISOString();
    const offset = (page - 1) * pageSize;
    if (collection === "evenements") {
      let query = db
        .from("events")
        .select(
          "slug,published_at,title_fr,title_en,description_fr,description_en,starts_at,ends_at,location",
        )
        .eq("status", "published")
        .lte("published_at", now);
      query = slug ? query.eq("slug", slug) : query.gte("ends_at", now);
      const { data, error } = await query
        .order("starts_at")
        .order("slug")
        .range(offset, offset + pageSize);
      const rows = event.array().safeParse(data);
      if (error || !rows.success) return null;
      return rows.data.map((item) => {
        const english = locale === "en";
        return {
          slug: item.slug,
          title: english && item.title_en ? item.title_en : item.title_fr,
          titleLang: english && item.title_en ? "en" : "fr",
          summary: english && item.description_en ? item.description_en : item.description_fr,
          summaryLang: english && item.description_en ? "en" : "fr",
          body: null,
          category: null,
          image: null,
          date: item.starts_at,
          end: item.ends_at,
          place: venue(item.location),
        };
      });
    }
    let query = db
      .from("posts")
      .select(
        `slug,published_at,title,excerpt,post_categories(id,slug,name_fr,name_en),studio_media(id,published,alt_en,alt_fr)${slug ? ",body_mdx" : ""}`,
      )
      .eq("locale", locale)
      .eq("status", "published")
      .lte("published_at", now);
    if (categoryId) query = query.eq("category_id", categoryId);
    if (slug) query = query.eq("slug", slug);
    const { data, error } = await query
      .order("published_at", { ascending: false })
      .order("slug")
      .range(offset, offset + pageSize);
    const rows = post.array().safeParse(data);
    if (error || !rows.success) return null;
    return rows.data.map((item) => ({
      slug: item.slug,
      title: item.title,
      titleLang: locale,
      summary: item.excerpt,
      summaryLang: locale,
      body: item.body_mdx,
      category: item.post_categories,
      image: item.studio_media?.published
        ? {
            src: `/api/media/${item.studio_media.id}.webp`,
            alt: locale === "en" ? item.studio_media.alt_en : item.studio_media.alt_fr,
          }
        : null,
      date: item.published_at,
      end: null,
      place: null,
    }));
  },
);
export type Entry = NonNullable<Awaited<ReturnType<typeof readEditorial>>>[number];
