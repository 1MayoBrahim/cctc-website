import { ActionLink } from "@/components/action-link";
import { LatestNews } from "@/components/latest-news";
import { Partners } from "@/components/partners";
import { Performance } from "@/components/performance";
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
      <article className="mx-auto grid [overflow-wrap:anywhere] max-w-xl items-center gap-12 px-5 py-10 md:px-10 lg:grid-cols-[1.08fr_1fr] lg:gap-16 lg:py-20">
        <div>
          <div aria-hidden="true" className="mb-6 flex h-2 w-28">
            <span className="flex-1 bg-ink-950" />
            <span className="flex-1 bg-saffron-500" />
            <span className="flex-1 bg-ember-600" />
          </div>
          <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.12em] text-ember-700 before:h-0.5 before:w-8 before:shrink-0 before:bg-ember-600">
            {t("home.heroEyebrow")}
          </p>
          <h1 className="mt-5 text-balance text-[clamp(2.4rem,8vw,3.8rem)] leading-[1.04] text-ink-950 lg:text-[clamp(3rem,4.65vw,4.2rem)]">
            {home?.title || t("home.heroTitle")}
          </h1>
          <p className="mt-6 max-w-[46ch] text-base leading-relaxed text-muted md:text-lg">
            {home?.lead || t("home.heroLead")}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2">
            <ActionLink href={href}>
              {t("home.heroServices")}
              <ArrowUpRight aria-hidden="true" size={20} />
            </ActionLink>
            <a
              href={locale === "en" ? "/en/contact" : "/contact"}
              className="inline-flex items-center gap-2 py-3 font-medium underline-offset-4 hover:underline"
            >
              {t("directory.contact")}
              <ArrowRight size={18} aria-hidden="true" />
            </a>
          </div>
          {home?.featured_path && (
            <a
              href={home.featured_path}
              className="mt-4 inline-flex items-center gap-2 py-3 font-semibold text-ember-700 underline underline-offset-4"
            >
              {home.featured_title}
              <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          )}
        </div>
        <Performance english={english} image={home?.image} />
      </article>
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
