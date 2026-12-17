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
      className="bg-ink-950 text-paper-50 [--color-ring:var(--color-saffron-500)]"
      aria-labelledby="services-title"
    >
      <div className="mx-auto max-w-xl px-5 py-14 md:px-10 lg:py-20">
        <div className="grid items-center gap-6 lg:grid-cols-2 lg:gap-14">
          <h2 id="services-title" className="text-4xl text-paper-50 sm:text-5xl">
            {t("title")}
          </h2>
          <p className="max-w-[54ch] text-lg text-paper-200">{t("lead")}</p>
        </div>
        <ul className="mt-10 grid gap-x-14 md:grid-cols-2">
          {services.map(({ key, Icon }) => (
            <li key={key} className="border-t border-white/25">
              <a
                href={`${href}#${key}`}
                className="group flex h-full items-center gap-4 py-5 font-medium text-paper-50 hover:text-saffron-500 sm:text-lg"
              >
                <Icon
                  className="shrink-0 text-saffron-500"
                  aria-hidden="true"
                  size={22}
                  strokeWidth={1.7}
                />
                <span className="underline-offset-4 group-hover:underline">
                  {t(`${key}.title`)}
                </span>
                <ArrowUpRight
                  className="ml-auto shrink-0 text-paper-200 transition-transform motion-safe:group-hover:translate-x-1"
                  aria-hidden="true"
                  size={20}
                />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
