import "server-only";
import { createClient } from "@/lib/supabase/server";
import { homepage } from "./homepage";
type Client = Awaited<ReturnType<typeof createClient>>;
export async function publishedPhoto(client: Client, id: string, en: boolean) {
  if (!id) return;
  const { data, error } = await client
    .from("studio_media")
    .select("id,alt_en,alt_fr")
    .eq("id", id)
    .eq("published", true)
    .abortSignal(AbortSignal.timeout(2500))
    .maybeSingle();
  if (error) return null;
  if (data?.id === id) return { id, alt: String(en ? data.alt_en : data.alt_fr) };
}
export async function liveHome(locale: string) {
  const client = await createClient();
  const { data } = await client
    .from("homepage")
    .select("title,lead,announcement,image_id,featured_title,featured_path")
    .eq("locale", locale)
    .abortSignal(AbortSignal.timeout(2500))
    .maybeSingle();
  const parsed = homepage.safeParse(data);
  if (!parsed.success) return;
  return {
    ...parsed.data,
    image: (await publishedPhoto(client, parsed.data.image_id, locale === "en")) ?? undefined,
  };
}
