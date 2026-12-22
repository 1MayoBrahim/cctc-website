import { ActionLink } from "@/components/action-link";
import { LatestNews } from "@/components/latest-news";
import { Partners } from "@/components/partners";
import { ServiceIndex } from "@/components/service-index";
import { UpcomingEvents } from "@/components/upcoming-events";
import { liveHome } from "@/lib/homepage-server";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";

export const dynamic = "force-dynamic";
export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const home = await liveHome(locale);
  const english = locale === "en";
  const prefix = english ? "/en" : "";
  const href = `${prefix}/services`;
  return (
    <>
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "Centre Communautaire Tchadien du Canada",
          logo: new URL(
            "/brand/cctc.png",
            process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
          ).href,
          alternateName: "CCTC",
          url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
          email: t.raw("footer.email"),
          telephone: "+15145725566",
        }).replaceAll("<", "\\u003c")}
      </script>
      {home?.announcement && (
        <aside className="bg-ink-950 px-5 py-4 text-center font-medium text-paper-50 [overflow-wrap:anywhere]">
          {home.announcement}
        </aside>
      )}
      <section
        aria-labelledby="hero-title"
        className="relative isolate w-full bg-paper-50"
      >
        <div className="grid min-h-[76svh] lg:min-h-[84svh] lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <div className="relative flex flex-col justify-center px-6 py-16 sm:px-10 md:py-20 lg:px-14 xl:px-20">
            <div aria-hidden="true" className="mb-8 flex h-2 w-32">
              <span className="flex-1 bg-ink-950" />
              <span className="flex-1 bg-saffron-500" />
              <span className="flex-1 bg-ember-600" />
            </div>
            <p className="flex items-center gap-3 font-semibold uppercase tracking-[0.14em] text-ember-700 before:h-0.5 before:w-10 before:shrink-0 before:bg-ember-600" style={{ fontSize: "var(--text-eyebrow)" }}>
              {t("home.heroEyebrow")}
            </p>
            <h1
              id="hero-title"
              className="mt-7 text-balance font-display text-ink-950 [overflow-wrap:break-word] [word-break:normal] [hyphens:none]"
              style={{
                fontSize: "clamp(2.5rem, 1.5rem + 2.6vw, 4.25rem)",
                lineHeight: 1.0,
                letterSpacing: "-0.03em",
              }}
            >
              {home?.title ? (
                home.title
              ) : english ? (
                <>
                  <span className="block">Shared roots.</span>
                  <span className="block">
                    A future <em className="italic text-ember-700">to build.</em>
                  </span>
                </>
              ) : (
                <>
                  <span className="block">Des racines communes.</span>
                  <span className="block">
                    Un avenir à <em className="italic text-ember-700">construire.</em>
                  </span>
                </>
              )}
            </h1>
            <p
              className="mt-8 max-w-[46ch] text-fog-700"
              style={{ fontSize: "var(--text-lede)", lineHeight: 1.45 }}
            >
              {home?.lead || t("home.heroLead")}
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-3">
              <ActionLink href={href}>
                {t("home.heroServices")}
                <ArrowUpRight aria-hidden="true" size={20} />
              </ActionLink>
              <a
                href={prefix + "/demande-service"}
                className="group inline-flex items-center gap-2 rounded-full border border-ink-950/15 bg-paper-100 px-5 py-3 text-sm font-semibold text-ink-950 transition hover:border-saffron-600 hover:bg-saffron-500/15"
              >
                <span>
                  {english ? "Need support?" : "Besoin d'accompagnement ?"}
                </span>
                <ArrowUpRight
                  size={16}
                  aria-hidden="true"
                  className="text-ember-700 transition-transform motion-safe:group-hover:translate-x-0.5"
                />
              </a>
            </div>
            {home?.featured_path && (
              <a
                href={home.featured_path}
                className="mt-8 inline-flex items-center gap-2 py-2 text-sm font-semibold text-ember-700 underline underline-offset-4 decoration-ember-600/40 hover:decoration-ember-600"
              >
                {home.featured_title}
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            )}
          </div>
          <div className="relative isolate overflow-hidden bg-ink-950 min-h-[52svh] lg:min-h-0">
            <img
              src={home?.image ? `/api/media/${home.image.id}.webp` : "/brand/performance.jpg"}
              alt={
                home?.image?.alt ??
                (english
                  ? "Musicians in blue, yellow and red perform outdoors with a balafon."
                  : "Des musiciens vêtus de bleu, de jaune et de rouge jouent en plein air avec un balafon.")
              }
              loading="eager"
              decoding="async"
              fetchPriority="high"
              className="absolute inset-0 h-full w-full object-cover object-[70%_30%]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-br from-ink-950/0 via-transparent to-ink-950/40"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 flex w-1.5 flex-col"
            >
              <span className="flex-1 bg-ember-600" />
              <span className="flex-1 bg-saffron-500" />
              <span className="flex-1 bg-ink-950/80" />
            </div>
          </div>
        </div>
      </section>
      <ServiceIndex href={href} />
      <Suspense fallback={null}>
        <UpcomingEvents locale={locale} />
      </Suspense>
      <section
        aria-labelledby="membership-title"
        className="mx-auto grid max-w-xl items-center gap-8 px-5 py-14 md:grid-cols-[1.3fr_1fr] md:px-10 lg:py-20"
      >
        <div>
          <div aria-hidden="true" className="mb-6 flex h-1.5 w-24">
            <span className="flex-1 bg-ink-950" />
            <span className="flex-1 bg-saffron-500" />
            <span className="flex-1 bg-ember-600" />
          </div>
          <h2 id="membership-title" className="text-balance text-4xl text-ink-950 sm:text-5xl">
            {english ? "Join the CCTC community" : "Rejoignez la communauté du CCTC"}
          </h2>
          <p className="mt-5 max-w-[48ch] text-lg text-muted">
            {english
              ? "Explore our mission and learn how to become a member. Already have an account? Sign in to your account."
              : "Découvrez notre mission et les démarches pour devenir membre. Vous avez déjà un compte ? Accédez à votre espace personnel."}
          </p>
        </div>
        <div className="border-b border-fog-500">
          {[
            ["/qui-sommes-nous", t("nav.about")],
            ["/devenir-membre", t("nav.member")],
            ["/devenir-benevole", t("nav.volunteer")],
            ["/faire-un-don", t("nav.donate")],
            ["/compte", t("nav.account")],
          ].map(([path, label]) => (
            <a
              key={path}
              href={prefix + path}
              className="group flex items-center justify-between gap-4 border-t border-fog-500 py-5 text-lg font-medium text-ink-950 hover:text-ember-700"
            >
              <span className="underline-offset-4 group-hover:underline">{label}</span>
              <ArrowUpRight
                aria-hidden="true"
                className="text-ember-700 transition-transform motion-safe:group-hover:translate-x-1"
              />
            </a>
          ))}
        </div>
      </section>
      <Suspense fallback={null}>
        <LatestNews locale={locale} />
      </Suspense>
      <Suspense fallback={null}>
        <Partners locale={locale} />
      </Suspense>
    </>
  );
}
