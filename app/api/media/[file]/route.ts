import { mediaBucket } from "@/lib/media-storage";
import { createClient } from "@/lib/supabase/server";
import { z } from "zod";
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const missing = () =>
    new Response(null, { status: 404, headers: { "Cache-Control": "private, no-store" } });
  const id = file.slice(0, -5);
  if (!file.endsWith(".webp") || !z.string().uuid().safeParse(id).success) return missing();
  const client = await createClient();
  // RLS checks visibility on every request, including after unpublishing.
  const { data } = await client.from("studio_media").select("id").eq("id", id).maybeSingle();
  if (data?.id !== id) return missing();
  const image = await mediaBucket()?.download(file);
  if (!image?.data) return missing();
  return new Response(image.data, {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
