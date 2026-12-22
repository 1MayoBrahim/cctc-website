import {
  ArrowUpRight,
  BookOpen,
  BriefcaseBusiness,
  Compass,
  HandHeart,
  HeartHandshake,
  House,
  MessageCircle,
  Music,
  Scale,
  Users,
} from "lucide-react";
import { getTranslations } from "next-intl/server";

export const services = [
  { key: "law", Icon: Scale },
  { key: "arrival", Icon: Compass },
  { key: "family", Icon: House },
  { key: "work", Icon: BriefcaseBusiness },
  { key: "wellness", Icon: HandHeart },
  { key: "youth", Icon: BookOpen },
  { key: "women", Icon: HeartHandshake },
  { key: "seniors", Icon: Users },
  { key: "dialogue", Icon: MessageCircle },
  { key: "culture", Icon: Music },
] as const;

export async function ServiceIndex({ href }: { href: string }) {
  const t = await getTranslations("directory");
  return (
    <section
      className="relative isolate bg-ink-950 text-paper-50 [--color-ring:var(--color-saffron-500)]"
      aria-labelledby="services-title"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-saffron-500/40 to-transparent"
      />
      <div
        className="mx-auto max-w-xl px-5 md:px-10"
        style={{ paddingTop: "var(--space-section-md)", paddingBottom: "var(--space-section-md)" }}
      >
        <div className="grid items-end gap-8 lg:grid-cols-[1fr_0.9fr] lg:gap-16">
          <div>
            <p
              className="flex items-center gap-3 font-semibold uppercase tracking-[0.14em] text-saffron-500 before:h-0.5 before:w-10 before:shrink-0 before:bg-saffron-500"
              style={{ fontSize: "var(--text-eyebrow)" }}
            >
              {t("eyebrow")}
            </p>
            <h2
              id="services-title"
              className="mt-5 text-balance font-display text-paper-50"
              style={{
                fontSize: "var(--text-display-sm)",
                lineHeight: 1.02,
                letterSpacing: "-0.03em",
              }}
            >
              {t("title")}
            </h2>
          </div>
          <p
            className="max-w-[54ch] text-paper-200"
            style={{ fontSize: "var(--text-body-lg)", lineHeight: 1.55 }}
          >
            {t("lead")}
          </p>
        </div>
        <ol className="mt-14 grid gap-x-12 md:grid-cols-2">
          {services.map(({ key }, i) => (
            <li key={key} className="group border-t border-white/15">
              <a
                href={`${href}#${key}`}
                className="relative flex items-baseline gap-5 py-7 pr-1 transition-colors"
              >
                <span
                  className="w-10 shrink-0 font-display tabular-nums text-saffron-500/75 transition-colors group-hover:text-saffron-500"
                  style={{ fontSize: "0.95rem", letterSpacing: "0.02em" }}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3
                  className="flex-1 text-balance font-display text-paper-50 transition-colors group-hover:text-saffron-300"
                  style={{
                    fontSize: "clamp(1.4rem, 1.05rem + 1vw, 2rem)",
                    lineHeight: 1.1,
                    letterSpacing: "-0.02em",
                  }}
                >
                  {t(`${key}.title`)}
                </h3>
                <ArrowUpRight
                  className="shrink-0 text-paper-200/50 transition-all group-hover:text-saffron-500 motion-safe:group-hover:translate-x-1"
                  aria-hidden="true"
                  size={20}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-saffron-500 transition-transform duration-500 ease-[var(--ease-brand)] group-hover:scale-x-100"
                />
              </a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
