import { pageBlocks, slug } from "@/lib/catalog";
import { createClient } from "@/lib/supabase/server";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props) {
  const en = (await params).locale === "en";
  return {
    title: en ? "Resources" : "Ressources",
    alternates: {
      canonical: en ? "/en/pages" : "/pages",
      languages: { fr: "/pages", en: "/en/pages" },
    },
  };
}
export default async function Resources({ params }: Props) {
  const { locale } = await params;
  const client = await createClient();
  const en = locale === "en";
  const prefix = en ? "/en" : "";
  const now = new Date().toISOString();
  const [pages, services] = await Promise.all([
    client
      .from("pages")
      .select("slug,title,blocks")
      .eq("locale", locale)
      .eq("status", "published")
      .lte("published_at", now)
      .order("title"),
    client
      .from("services")
      .select("slug,title_fr,title_en,body_fr,body_en")
      .eq("status", "published")
      .lte("published_at", now)
      .order("order_index"),
  ]);
  const links = pages.data?.filter(
    (p) => slug.safeParse(p.slug).success && pageBlocks.safeParse(p.blocks).success,
  );
  return (
    <article className="mx-auto max-w-prose space-y-8 px-5 py-16 [overflow-wrap:anywhere]">
      <h1 className="text-5xl">{en ? "Resources" : "Ressources"}</h1>
      {(pages.error || services.error) && (
        <p>
          {en
            ? "Some resources are temporarily unavailable."
            : "Certaines ressources sont temporairement indisponibles."}
        </p>
      )}
      {links?.map((p) => (
        <a key={p.slug} className="block text-xl underline" href={`${prefix}/pages/${p.slug}`}>
          {p.title}
        </a>
      ))}
      {services.data?.map((s) => (
        <section className="border-t border-fog-500 pt-6" key={s.slug}>
          <h2 className="text-3xl" lang={en && s.title_en ? "en" : "fr"}>
            {(en && s.title_en) || s.title_fr}
          </h2>
          <p className="my-5 whitespace-pre-wrap" lang={en && s.body_en ? "en" : "fr"}>
            {(en && s.body_en) || s.body_fr}
          </p>
          <a
            className="underline"
            href={`${prefix}/demande-service?slug=${encodeURIComponent(s.slug)}`}
          >
            {en ? "Request this service" : "Demander ce service"}
          </a>
        </section>
      ))}
      <a className="block underline" href={`${prefix}/services`}>
        {en ? "Explore all service areas" : "Voir tous les domaines d’intervention"}
      </a>
    </article>
  );
}
