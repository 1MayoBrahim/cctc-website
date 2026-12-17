"use server";
import { reviewer } from "@/components/studio-access";
export async function listImages(page: number) {
  if (!Number.isInteger(page) || page < 0 || page > 99999) return null;
  const { admin, client } = await reviewer();
  if (!admin) return null;
  const { data, error } = await client
    .from("studio_media")
    .select("id,title,folder,alt_fr,alt_en")
    .eq("published", true)
    .order("created_at", { ascending: false })
    .order("id")
    .range(page * 12, page * 12 + 12);
  if (error || !data) return null;
  return {
    more: data.length > 12,
    items: data.slice(0, 12).map(({ id, title, folder, alt_fr, alt_en }) => ({
      id: String(id),
      title: String(title),
      folder: String(folder),
      alt_fr: String(alt_fr),
      alt_en: String(alt_en),
    })),
  };
}
