import { partnerLabels, website } from "@/lib/partners";
import { createClient } from "@/lib/supabase/server";
import { ArrowUpRight } from "lucide-react";

export async function Partners({ locale }: { locale: string }) {
  const client = await createClient();
  const { data, error } = await client
    .from("partners")
    .select("id,name,name_en,kind,url")
    .eq("status", "published")
    .or(`published_at.is.null,published_at.lte.${new Date().toISOString()}`)
    .order("order_index")
    .order("name")
    .order("id");
  if (error || !data?.length) return null;
  const en = locale === "en";
  const labels = partnerLabels(en);
  return (
    <section className="bg-paper-50" aria-label={labels.title}>
      <div className="mx-auto max-w-xl space-y-10 px-5 py-14 md:px-10">
        {(["partner", "sponsor"] as const).map((kind) => {
          const rows = data.filter((row) => row.kind === kind);
          if (!rows.length) return null;
          return (
            <div key={kind} className="grid gap-6 md:grid-cols-[1fr_2fr]">
              <h2 className="text-4xl text-ink-950">{labels[kind]}</h2>
              <ul className="grid gap-x-8 sm:grid-cols-2">
                {rows.map((row) => {
                  const name = (en && row.name_en) || row.name;
                  const link = website.safeParse(row.url);
                  return (
                    <li key={row.id} className="border-t border-paper-200 py-4 text-lg font-medium">
                      {link.success ? (
                        <a
                          href={link.data}
                          rel={kind === "sponsor" ? "sponsored noreferrer" : "noreferrer"}
                          className="inline-flex items-center gap-2 underline underline-offset-4 hover:text-ember-700"
                        >
                          {name}
                          <ArrowUpRight aria-hidden="true" size={18} className="shrink-0" />
                        </a>
                      ) : (
                        name
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
