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
        className="relative isolate w-full overflow-hidden bg-forest-900 text-paper-50"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgba(246,241,232,0.8) 1px, transparent 0)",
            backgroundSize: "28px 28px",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-6 hidden flex-col items-center justify-between py-10 font-semibold uppercase tracking-[0.3em] text-paper-50/50 md:flex md:left-8 lg:left-10"
          style={{ fontSize: "0.625rem" }}
        >
          <span>CCTC · Montréal</span>
          <span className="rotate-180" style={{ writingMode: "vertical-rl" }}>
            {english ? "Chadian community of Canada" : "Communauté tchadienne du Canada"}
          </span>
        </div>
        <div className="relative mx-auto grid min-h-[92svh] max-w-[1400px] grid-cols-1 gap-10 px-6 pt-14 pb-20 sm:px-10 md:pt-20 md:pb-24 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-16 lg:px-20 lg:pt-28">
          <div className="relative flex flex-col justify-between">
            <div>
              <div
                className="flex items-center gap-4 font-semibold uppercase tracking-[0.3em] text-saffron-300"
                style={{ fontSize: "0.7rem" }}
              >
                <span className="h-px w-10 bg-saffron-500" aria-hidden="true" />
                <span>Édition 2026 · N°01</span>
              </div>
              <p
                className="mt-14 max-w-[18ch] font-medium uppercase tracking-[0.18em] text-paper-300"
                style={{ fontSize: "0.75rem" }}
              >
                {t("home.heroEyebrow")}
              </p>
            </div>
            <h1
              id="hero-title"
              className="font-display text-paper-50 [overflow-wrap:break-word] [word-break:normal] [hyphens:none]"
              style={{
                fontSize: "clamp(3rem, 1.5rem + 5.5vw, 7.5rem)",
                lineHeight: 0.92,
                letterSpacing: "-0.035em",
                marginTop: "clamp(2.5rem, 2rem + 2vw, 4.5rem)",
              }}
            >
              {home?.title ? (
                home.title
              ) : english ? (
                <>
                  <span className="block">Shared roots.</span>
                  <span className="block">
                    A future <em className="italic font-light text-saffron-300">to build.</em>
                  </span>
                </>
              ) : (
                <>
                  <span className="block">Des racines</span>
                  <span className="block">communes.</span>
                  <span className="block">
                    Un avenir à
                  </span>
                  <span className="block">
                    <em className="italic font-light text-saffron-300">construire.</em>
                  </span>
                </>
              )}
            </h1>
            <div className="mt-12 flex flex-col gap-10 sm:flex-row sm:items-end sm:justify-between">
              <p
                className="max-w-[44ch] text-paper-300"
                style={{ fontSize: "clamp(1rem, 0.95rem + 0.4vw, 1.25rem)", lineHeight: 1.5 }}
              >
                {home?.lead || t("home.heroLead")}
              </p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-3">
                <a
                  href={href}
                  className="group inline-flex items-center gap-2 bg-saffron-500 px-6 py-3.5 text-sm font-semibold text-ink-950 transition hover:bg-saffron-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron-500"
                >
                  <span>{t("home.heroServices")}</span>
                  <ArrowUpRight
                    aria-hidden="true"
                    size={18}
                    className="transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
                  />
                </a>
                <a
                  href={prefix + "/demande-service"}
                  className="group inline-flex items-center gap-2 border border-paper-50/25 px-5 py-3 text-sm font-semibold text-paper-50 transition hover:border-saffron-500 hover:text-saffron-300"
                >
                  <span>{english ? "Need support?" : "Besoin d'accompagnement ?"}</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
          <div className="relative">
            <div className="relative aspect-[3/4] overflow-hidden lg:mt-10">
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
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-forest-900 via-forest-900/40 to-transparent"
              />
              <span
                aria-hidden="true"
                className="absolute -top-2 -left-2 h-10 w-10 border-t-2 border-l-2 border-saffron-500"
              />
              <span
                aria-hidden="true"
                className="absolute -bottom-2 -right-2 h-10 w-10 border-b-2 border-r-2 border-clay-500"
              />
            </div>
            {home?.featured_path && (
              <a
                href={home.featured_path}
                className="mt-6 inline-flex max-w-full items-center gap-2 py-2 text-sm font-semibold text-saffron-300 underline underline-offset-4 decoration-saffron-500/40 hover:decoration-saffron-500"
              >
                <span className="truncate">{home.featured_title}</span>
                <ArrowUpRight size={16} aria-hidden="true" className="shrink-0" />
              </a>
            )}
          </div>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 flex h-1"
        >
          <span className="flex-1 bg-saffron-500" />
          <span className="flex-1 bg-clay-500" />
          <span className="flex-1 bg-forest-900" />
        </div>
      </section>
      <section
        aria-labelledby="identity-title"
        className="relative isolate bg-paper-50 text-ink-950"
        style={{
          paddingTop: "var(--space-section-lg)",
          paddingBottom: "var(--space-section-md)",
        }}
      >
        <div className="mx-auto max-w-[1200px] px-6 md:px-10 lg:px-20">
          <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,5fr)]">
            <div className="flex flex-col gap-4">
              <p
                className="font-semibold uppercase tracking-[0.28em] text-clay-700"
                style={{ fontSize: "0.7rem" }}
              >
                {english ? "§ 01" : "§ 01"}
              </p>
              <p
                className="font-semibold uppercase tracking-[0.18em] text-ink-950/70"
                style={{ fontSize: "0.75rem" }}
              >
                {english ? "Who we are" : "Qui sommes-nous"}
              </p>
            </div>
            <div>
              <h2
                id="identity-title"
                className="font-display text-ink-950"
                style={{
                  fontSize: "clamp(2rem, 1rem + 4vw, 5rem)",
                  lineHeight: 1.03,
                  letterSpacing: "-0.028em",
                }}
              >
                {english ? (
                  <>
                    A registered charity, rooted in Chad,{" "}
                    <em className="italic font-light text-clay-700">at home in Canada.</em>
                  </>
                ) : (
                  <>
                    Un organisme de bienfaisance, enraciné au Tchad,{" "}
                    <em className="italic font-light text-clay-700">à la maison au Canada.</em>
                  </>
                )}
              </h2>
            </div>
          </div>
          <div className="mt-16 grid gap-12 md:grid-cols-[minmax(0,1fr)_minmax(0,5fr)] md:gap-16">
            <div className="hidden md:block" />
            <div className="grid gap-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-20">
              <div>
                <p
                  className="font-display text-ink-950"
                  style={{
                    fontSize: "clamp(1.4rem, 1rem + 1.2vw, 2.1rem)",
                    lineHeight: 1.3,
                    letterSpacing: "-0.015em",
                  }}
                >
                  {english
                    ? "We accompany the Chadian community in its social, cultural and economic integration in Canada — and we hold open a place to belong."
                    : "Nous accompagnons la communauté tchadienne dans son intégration sociale, culturelle et économique au Canada — et nous tenons ouvert un lieu où appartenir."}
                </p>
                <div className="mt-10">
                  <ActionLink href={prefix + "/qui-sommes-nous"}>
                    {english ? "Our mission in full" : "Découvrir notre mission"}
                    <ArrowUpRight aria-hidden="true" size={20} />
                  </ActionLink>
                </div>
              </div>
              <ol className="flex flex-col divide-y divide-ink-950/10 self-end border-t border-ink-950/10">
                {(
                  [
                    {
                      n: "01",
                      title: english ? "A reference point" : "Un point de repère",
                      body: english ? "on arrival" : "à l'arrivée",
                    },
                    {
                      n: "02",
                      title: english ? "A bridge" : "Un pont",
                      body: english ? "between generations" : "entre les générations",
                    },
                    {
                      n: "03",
                      title: english ? "A mission" : "Une mission",
                      body: english ? "of integration" : "d'intégration",
                    },
                  ] as const
                ).map((pillar) => (
                  <li key={pillar.n} className="flex items-baseline gap-5 py-5">
                    <span
                      className="font-display text-clay-600"
                      style={{ fontSize: "0.95rem", letterSpacing: "0.05em" }}
                      aria-hidden="true"
                    >
                      {pillar.n}
                    </span>
                    <div className="flex-1">
                      <p
                        className="font-display text-ink-950"
                        style={{ fontSize: "clamp(1.1rem, 0.95rem + 0.4vw, 1.35rem)", lineHeight: 1.15 }}
                      >
                        {pillar.title}
                      </p>
                      <p className="mt-1 text-fog-700" style={{ fontSize: "0.9rem" }}>
                        {pillar.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>
      <ServiceIndex href={href} />
      <Suspense fallback={null}>
        <UpcomingEvents locale={locale} />
      </Suspense>
      <section
        aria-labelledby="engagement-title"
        className="relative isolate bg-paper-50 text-ink-950"
        style={{
          paddingTop: "var(--space-section-lg)",
          paddingBottom: "var(--space-section-md)",
        }}
      >
        <div className="mx-auto max-w-[1200px] px-6 md:px-10 lg:px-20">
          <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,5fr)]">
            <p
              className="font-semibold uppercase tracking-[0.28em] text-clay-700"
              style={{ fontSize: "0.7rem" }}
            >
              § 05
            </p>
            <p
              className="font-semibold uppercase tracking-[0.18em] text-ink-950/70"
              style={{ fontSize: "0.75rem" }}
            >
              {english ? "Belonging, four ways" : "Appartenir, quatre façons"}
            </p>
          </div>
          <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-20">
            <a
              href={prefix + "/devenir-membre"}
              className="group relative isolate flex flex-col overflow-hidden bg-forest-900 p-8 text-paper-50 md:p-12 lg:min-h-[32rem] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron-500"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 w-1/2 opacity-30"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 1px 1px, rgba(246,241,232,0.5) 1px, transparent 0)",
                  backgroundSize: "20px 20px",
                }}
              />
              <div className="relative flex items-center justify-between gap-6">
                <span
                  className="font-semibold uppercase tracking-[0.28em] text-saffron-300"
                  style={{ fontSize: "0.7rem" }}
                >
                  {english ? "Featured · Member" : "À la une · Membre"}
                </span>
                <span
                  className="font-display text-paper-50/60"
                  style={{ fontSize: "1.5rem", lineHeight: 1 }}
                  aria-hidden="true"
                >
                  01
                </span>
              </div>
              <h3
                className="relative mt-10 font-display text-paper-50"
                style={{
                  fontSize: "clamp(2rem, 1.3rem + 2.5vw, 3.75rem)",
                  lineHeight: 0.98,
                  letterSpacing: "-0.03em",
                }}
              >
                {english ? (
                  <>
                    Join the Centre{" "}
                    <em className="italic font-light text-saffron-300">officially.</em>
                  </>
                ) : (
                  <>
                    Devenez membre{" "}
                    <em className="italic font-light text-saffron-300">officiellement.</em>
                  </>
                )}
              </h3>
              <p
                className="relative mt-6 max-w-[42ch] text-paper-300"
                style={{ fontSize: "clamp(1rem, 0.95rem + 0.3vw, 1.15rem)", lineHeight: 1.55 }}
              >
                {english
                  ? "An official membership is the clearest way to stand with the Centre: you support the mandate and you take part in community decisions."
                  : "Une adhésion officielle est la manière la plus claire de vous tenir aux côtés du Centre : vous soutenez le mandat et vous prenez part aux décisions de la communauté."}
              </p>
              <span className="relative mt-auto flex items-center gap-2 pt-10 text-sm font-semibold text-saffron-300">
                <span className="underline-offset-4 group-hover:underline">
                  {english ? "Become a member" : "Devenir membre"}
                </span>
                <ArrowUpRight
                  aria-hidden="true"
                  size={18}
                  className="transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
                />
              </span>
            </a>
            <div>
              <h2
                id="engagement-title"
                className="font-display text-ink-950"
                style={{
                  fontSize: "clamp(1.75rem, 1.2rem + 1.6vw, 3rem)",
                  lineHeight: 1.03,
                  letterSpacing: "-0.025em",
                }}
              >
                {english ? (
                  <>
                    Three more{" "}
                    <em className="italic font-light text-clay-700">ways to show up.</em>
                  </>
                ) : (
                  <>
                    Trois autres{" "}
                    <em className="italic font-light text-clay-700">façons d'être là.</em>
                  </>
                )}
              </h2>
              <ol className="mt-8 flex flex-col divide-y divide-ink-950/10 border-t border-ink-950/10">
                {(
                  [
                    {
                      n: "02",
                      path: "/devenir-benevole",
                      role: english ? "Volunteer" : "Bénévole",
                      line: english
                        ? "Give an hour to the projects and events that bring the community to life."
                        : "Offrez une heure aux projets et événements qui font vivre la communauté.",
                      cta: english ? "Become a volunteer" : "Devenir bénévole",
                    },
                    {
                      n: "03",
                      path: "/contact?sujet=partenariat",
                      role: english ? "Partner" : "Partenaire",
                      line: english
                        ? "Institution, business, organization — let's build a lasting collaboration."
                        : "Institution, entreprise, organisme — construisons une collaboration durable.",
                      cta: english ? "Open a conversation" : "Ouvrir la discussion",
                    },
                    {
                      n: "04",
                      path: "/faire-un-don",
                      role: english ? "Donor" : "Donateur",
                      line: english
                        ? "A one-time or monthly gift keeps the daily work of the Centre running."
                        : "Un don ponctuel ou mensuel soutient le travail quotidien du Centre.",
                      cta: english ? "Make a donation" : "Faire un don",
                    },
                  ] as const
                ).map((row) => (
                  <li key={row.n}>
                    <a
                      href={prefix + row.path}
                      className="group flex items-start gap-6 py-6 transition hover:bg-ink-950/[0.02] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay-600"
                    >
                      <span
                        className="shrink-0 font-display text-clay-600"
                        style={{ fontSize: "1rem", letterSpacing: "0.05em" }}
                        aria-hidden="true"
                      >
                        {row.n}
                      </span>
                      <div className="flex-1">
                        <p
                          className="font-semibold uppercase tracking-[0.18em] text-ink-950"
                          style={{ fontSize: "0.72rem" }}
                        >
                          {row.role}
                        </p>
                        <p
                          className="mt-2 font-display text-ink-950"
                          style={{
                            fontSize: "clamp(1.15rem, 0.95rem + 0.6vw, 1.5rem)",
                            lineHeight: 1.2,
                          }}
                        >
                          {row.line}
                        </p>
                        <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-clay-700">
                          <span className="underline-offset-4 group-hover:underline">
                            {row.cta}
                          </span>
                          <ArrowUpRight
                            size={14}
                            aria-hidden="true"
                            className="transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
                          />
                        </span>
                      </div>
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </div>
          <div className="mt-16 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-ink-950/10 pt-8 text-sm text-fog-700">
            <span>{english ? "Already a member?" : "Déjà membre ?"}</span>
            <a
              href={prefix + "/compte"}
              className="inline-flex items-center gap-1.5 font-semibold text-clay-700 underline underline-offset-4 decoration-clay-600/40 transition hover:decoration-clay-600"
            >
              {english ? "Sign in to your account" : "Accéder à votre espace"}
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
      <section
        aria-labelledby="donate-title"
        className="relative isolate overflow-hidden bg-forest-900 text-paper-50"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-px bg-paper-50/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-px bg-paper-50/10"
        />
        <div
          className="relative mx-auto max-w-[1200px] px-6 md:px-10 lg:px-20"
          style={{
            paddingTop: "var(--space-section-lg)",
            paddingBottom: "var(--space-section-lg)",
          }}
        >
          <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,5fr)]">
            <p
              className="font-semibold uppercase tracking-[0.28em] text-clay-500"
              style={{ fontSize: "0.7rem" }}
            >
              § 06
            </p>
            <p
              className="font-semibold uppercase tracking-[0.18em] text-paper-300"
              style={{ fontSize: "0.75rem" }}
            >
              {english ? "Support the Centre" : "Soutenir le Centre"}
            </p>
          </div>
          <h2
            id="donate-title"
            className="mt-10 font-display text-paper-50"
            style={{
              fontSize: "clamp(3rem, 1.6rem + 5vw, 8.5rem)",
              lineHeight: 0.9,
              letterSpacing: "-0.04em",
            }}
          >
            {english ? (
              <>
                Keep the doors{" "}
                <em className="italic font-light text-saffron-300">open.</em>
              </>
            ) : (
              <>
                Gardez les portes{" "}
                <em className="italic font-light text-saffron-300">ouvertes.</em>
              </>
            )}
          </h2>
          <div className="mt-14 grid gap-10 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:items-end md:gap-20">
            <p
              className="max-w-[60ch] text-paper-300"
              style={{ fontSize: "clamp(1.05rem, 0.95rem + 0.4vw, 1.3rem)", lineHeight: 1.5 }}
            >
              {english
                ? "The Centre is a registered charity. A one-time or monthly gift funds the welcome, the referrals, the gatherings, and the daily work of integration for the Chadian community in Canada."
                : "Le Centre est un organisme de bienfaisance enregistré. Un don, ponctuel ou mensuel, finance l'accueil, l'orientation, les rassemblements et le travail quotidien d'intégration pour la communauté tchadienne au Canada."}
            </p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-3 md:justify-end">
              <a
                href={prefix + "/faire-un-don"}
                className="group inline-flex items-center gap-2 bg-saffron-500 px-6 py-3.5 text-sm font-semibold text-ink-950 transition hover:bg-saffron-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron-500"
              >
                <span>{english ? "Make a donation" : "Faire un don"}</span>
                <ArrowUpRight
                  size={18}
                  aria-hidden="true"
                  className="transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
                />
              </a>
              <a
                href={prefix + "/faire-un-don"}
                className="inline-flex items-center gap-2 border border-paper-50/25 px-5 py-3 text-sm font-semibold text-paper-50 transition hover:border-saffron-500 hover:text-saffron-300"
              >
                <span>{english ? "Give monthly" : "Donner chaque mois"}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
          <dl className="mt-16 grid gap-6 border-t border-paper-50/15 pt-10 sm:grid-cols-3">
            {(
              [
                {
                  label: english ? "Registered charity" : "Organisme enregistré",
                  value: english ? "In Canada" : "Au Canada",
                },
                {
                  label: english ? "Pace of giving" : "Rythme de don",
                  value: english ? "One-time or monthly" : "Ponctuel ou mensuel",
                },
                {
                  label: english ? "Where it goes" : "Ce que ça finance",
                  value: english
                    ? "Welcome, referrals, gatherings"
                    : "Accueil, orientation, rassemblements",
                },
              ] as const
            ).map((item) => (
              <div key={item.label}>
                <dt
                  className="font-semibold uppercase tracking-[0.18em] text-saffron-300"
                  style={{ fontSize: "0.7rem" }}
                >
                  {item.label}
                </dt>
                <dd
                  className="mt-3 font-display text-paper-50"
                  style={{ fontSize: "clamp(1.15rem, 1rem + 0.5vw, 1.5rem)", lineHeight: 1.2 }}
                >
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <Suspense fallback={null}>
        <LatestNews locale={locale} />
      </Suspense>
      <Suspense fallback={null}>
        <Partners locale={locale} />
      </Suspense>
      <section
        aria-labelledby="newsletter-title"
        className="relative isolate bg-paper-50"
        style={{
          paddingTop: "var(--space-section-sm)",
          paddingBottom: "var(--space-section-sm)",
        }}
      >
        <div className="mx-auto max-w-[1200px] px-6 md:px-10 lg:px-20">
          <div className="flex flex-col gap-6 border-t border-ink-950/15 pt-10 md:flex-row md:items-end md:justify-between md:gap-10">
            <h2
              id="newsletter-title"
              className="max-w-[26ch] font-display text-ink-950"
              style={{
                fontSize: "clamp(1.5rem, 1rem + 1.6vw, 2.75rem)",
                lineHeight: 1.05,
                letterSpacing: "-0.025em",
              }}
            >
              {english ? (
                <>
                  A short letter{" "}
                  <em className="italic font-light text-clay-700">from the Centre.</em>
                </>
              ) : (
                <>
                  Un courrier court{" "}
                  <em className="italic font-light text-clay-700">du Centre.</em>
                </>
              )}
            </h2>
            <a
              href={prefix + "/infolettre"}
              className="group inline-flex items-center gap-2 self-start text-sm font-semibold text-ink-950 md:self-end"
            >
              <span className="underline underline-offset-[6px] decoration-clay-600 group-hover:decoration-ink-950">
                {english ? "Subscribe to the newsletter" : "S'abonner à l'infolettre"}
              </span>
              <ArrowUpRight
                size={18}
                aria-hidden="true"
                className="text-clay-700 transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
              />
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
