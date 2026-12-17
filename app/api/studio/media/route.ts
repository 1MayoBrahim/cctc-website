import { reviewer } from "@/components/studio-access";
import { boundedBody } from "@/lib/bounded-body";
import { publicEnv } from "@/lib/env";
import { maxImageBytes, prepareImage } from "@/lib/media-image";
import { mediaBucket } from "@/lib/media-storage";
import { z } from "zod";
const label = (limit: number) => z.string().trim().min(1).max(limit);
const metadata = z.object({
  title: label(120),
  folder: label(60),
  alt_fr: label(300),
  alt_en: label(300),
  published: z
    .literal("on")
    .optional()
    .transform((v) => v === "on"),
});
export async function POST(request: Request) {
  const origin = new URL(publicEnv.NEXT_PUBLIC_SITE_URL).origin;
  if (request.headers.get("origin") !== origin) return new Response(null, { status: 403 });
  const { admin, client } = await reviewer();
  if (!admin) return new Response(null, { status: 403 });
  const type = request.headers.get("content-type") ?? "";
  if (!type.startsWith("multipart/form-data;")) return new Response(null, { status: 415 });
  const body = await boundedBody(request, maxImageBytes + 65536);
  if (!body) return new Response(null, { status: 413 });
  const form = await new Response(body, { headers: { "content-type": type } })
    .formData()
    .catch(() => null);
  if (!form) return new Response(null, { status: 400 });
  const prefix = form.get("locale") === "en" ? "/en" : "";
  const back = (error?: string) =>
    Response.redirect(
      `${origin + prefix}/studio/medias?${error ? `error=${error}` : "saved=1"}`,
      303,
    );
  const parsed = metadata.safeParse(Object.fromEntries(form));
  if (!parsed.success) return back("invalid");
  if (form.has("id")) {
    const id = z.string().uuid().safeParse(form.get("id"));
    if (!id.success) return back("invalid");
    const edit = await client
      .from("studio_media")
      .update(parsed.data)
      .eq("id", id.data)
      .select("id")
      .maybeSingle();
    return back(edit.data?.id === id.data ? undefined : "failed");
  }
  const file = form.get("file");
  if (!(file instanceof File)) return back("invalid");
  if (file.size > maxImageBytes) return back("size");
  const image = await prepareImage(file);
  if (!image) return back("image");
  const bucket = mediaBucket();
  if (!bucket) return back("failed");
  const id = crypto.randomUUID();
  const path = `${id}.webp`;
  const upload = await bucket.upload(path, image, { contentType: "image/webp", upsert: false });
  if (upload.error) return back("failed");
  const { error } = await client.from("studio_media").insert({ id, ...parsed.data });
  if (error) {
    // Only clean up our new object after a definite database rejection.
    if (error.code) await bucket.remove([path]);
    return back("failed");
  }
  return back();
}
