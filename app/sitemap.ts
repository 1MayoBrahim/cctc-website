import { pageBlocks } from "@/lib/catalog";
import { publicEnv } from "@/lib/env";
import { createClient } from "@supabase/supabase-js";
import type { MetadataRoute } from "next";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = new URL(publicEnv.NEXT_PUBLIC_SITE_URL).origin;
  const result: MetadataRoute.Sitemap = [];
  function pair(path: string) {
    const languages = { fr: origin + (path || "/"), en: `${origin}/en${path}` };
    for (const url of Object.values(languages)) result.push({ url, alternates: { languages } });
  }
  for (const path of [
    "",
    "/services",
    "/contact",
    "/infolettre",
    "/blog",
    "/evenements",
    "/pages",
    "/confidentialite",
    "/devenir-membre",
    "/devenir-benevole",
    "/qui-sommes-nous",
    "/faq",
    "/qui-sommes-nous/histoire",
    "/qui-sommes-nous/mission",
    "/qui-sommes-nous/conseil-administration",
    "/faire-un-don",
  ])
    pair(path);
  const db = createClient(
    publicEnv.NEXT_PUBLIC_SUPABASE_URL,
    publicEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const now = new Date().toISOString();
  await Promise.all(
    (["posts", "events", "pages"] as const).map(async (table) => {
      for (let offset = 0; offset < 12000; offset += 500) {
        const { data, error } = await db
          .from(table)
          .select(
            table === "events" ? "slug" : table === "pages" ? "locale,slug,blocks" : "locale,slug",
          )
          .eq("status", "published")
          .lte("published_at", now)
          .order("id")
          .range(offset, offset + 499)
          .overrideTypes<
            { slug: string; locale?: "fr" | "en"; blocks?: unknown }[],
            { merge: false }
          >();
        if (error || !data) break;
        for (const row of data) {
          if (!/^[\p{L}\p{N}_-]+$/u.test(row.slug)) continue;
          const slug = encodeURIComponent(row.slug);
          if (table === "events") pair(`/evenements/${slug}`);
          else if (
            "locale" in row &&
            (table === "posts" || ("blocks" in row && pageBlocks.safeParse(row.blocks).success))
          )
            result.push({
              url: `${origin}${row.locale === "en" ? "/en" : ""}/${table === "posts" ? "blog" : "pages"}/${slug}`,
            });
        }
        if (data.length < 500) break;
      }
    }),
  );
  return result;
}
