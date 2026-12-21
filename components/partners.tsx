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
      <div className="mx-auto max-w-xl space-y-14 px-5 py-14 md:px-10 lg:py-20">
        {(["partner", "sponsor"] as const).map((kind) => {
          const rows = data.filter((row) => row.kind === kind);
          if (!rows.length) return null;
          return (
            <div key={kind}>
              <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.12em] text-ember-700 before:h-0.5 before:w-8 before:shrink-0 before:bg-ember-600">
                {en ? "In partnership with" : "En partenariat avec"}
              </p>
              <h2 className="mt-3 text-balance text-4xl text-ink-950 sm:text-5xl">
                {labels[kind]}
              </h2>
              <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {rows.map((row) => {
                  const name = (en && row.name_en) || row.name;
                  const link = website.safeParse(row.url);
                  const base =
                    "group relative flex min-h-24 flex-col justify-between gap-3 overflow-hidden rounded-lg border border-paper-200 bg-paper-100 p-5 transition";
                  const inner = (
                    <>
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute left-0 top-0 h-0.5 w-10 bg-saffron-500"
                      />
                      <span className="font-display text-lg leading-tight text-ink-950 sm:text-xl">
                        {name}
                      </span>
                      <span className="flex items-center justify-between text-xs font-medium uppercase tracking-[0.12em] text-ember-700">
                        {kind === "partner"
                          ? en
                            ? "Partner"
                            : "Partenaire"
                          : en
                            ? "Sponsor"
                            : "Commanditaire"}
                        {link.success && (
                          <ArrowUpRight
                            aria-hidden="true"
                            size={16}
                            className="shrink-0 text-ember-700 transition-transform motion-safe:group-hover:translate-x-0.5"
                          />
                        )}
                      </span>
                    </>
                  );
                  return (
                    <li key={row.id}>
                      {link.success ? (
                        <a
                          href={link.data}
                          rel={kind === "sponsor" ? "sponsored noreferrer" : "noreferrer"}
                          className={`${base} hover:border-ember-600 hover:bg-paper-50 hover:shadow-[0_18px_40px_-28px_rgba(11,24,48,0.35)]`}
                        >
                          {inner}
                        </a>
                      ) : (
                        <div className={base}>{inner}</div>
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
