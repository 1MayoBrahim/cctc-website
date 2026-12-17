import { Blocks } from "@/components/blocks";
import { pageBlocks, slug } from "@/lib/catalog";
import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { cache } from "react";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ locale: string; slug: string }> };
const read = cache(async (locale: string, id: string) => {
  if (!slug.safeParse(id).success) notFound();
  const client = await createClient();
  const { data, error } = await client
    .from("pages")
    .select("title,blocks")
    .eq("slug", id)
    .eq("locale", locale)
    .eq("status", "published")
    .lte("published_at", new Date().toISOString())
    .maybeSingle();
  if (error) throw new Error("Unable to load resource");
  const parsed = pageBlocks.safeParse(data?.blocks);
  if (!data || !parsed.success) notFound();
  const firstProse = parsed.data.find((b) => b.type === "prose");
  return { title: data.title, blocks: parsed.data, description: firstProse?.text ?? null };
});
export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  const page = await read(locale, slug);
  return {
    title: page.title,
    description: page.description?.slice(0, 160),
    alternates: { canonical: `${locale === "en" ? "/en" : ""}/pages/${slug}` },
  };
}
export default async function Page({ params }: Props) {
  const { locale, slug } = await params;
  const page = await read(locale, slug);
  return (
    <article className="mx-auto max-w-prose space-y-8 px-5 py-16 [overflow-wrap:anywhere]">
      <a className="underline" href={locale === "en" ? "/en/pages" : "/pages"}>
        {locale === "en" ? "Resources" : "Ressources"}
      </a>
      <h1 className="text-5xl">{page.title}</h1>
      <Blocks blocks={page.blocks} />
    </article>
  );
}
