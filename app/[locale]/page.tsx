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
      <section aria-labelledby="hero-title" className="relative isolate w-full bg-paper-50">
        <div className="grid min-h-[76svh] lg:min-h-[84svh] lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <div className="relative flex flex-col justify-center px-6 py-16 sm:px-10 md:py-20 lg:px-14 xl:px-20">
            <div aria-hidden="true" className="mb-8 flex h-2 w-32">
              <span className="flex-1 bg-ink-950" />
              <span className="flex-1 bg-saffron-500" />
              <span className="flex-1 bg-ember-600" />
            </div>
            <p
              className="flex items-center gap-3 font-semibold uppercase tracking-[0.14em] text-ember-700 before:h-0.5 before:w-10 before:shrink-0 before:bg-ember-600"
              style={{ fontSize: "var(--text-eyebrow)" }}
            >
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
                <span>{english ? "Need support?" : "Besoin d'accompagnement ?"}</span>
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
      <section
        aria-labelledby="identity-title"
        className="relative isolate overflow-hidden bg-paper-50"
        style={{
          paddingTop: "var(--space-section-md)",
          paddingBottom: "var(--space-section-md)",
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-1/4 h-64 w-64 rounded-full bg-saffron-500/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-ember-600/10 blur-3xl"
        />
        <div className="relative mx-auto max-w-xl px-5 md:px-10">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-20">
            <div>
              <p
                className="flex items-center gap-3 font-semibold uppercase tracking-[0.14em] text-ember-700 before:h-0.5 before:w-10 before:shrink-0 before:bg-ember-600"
                style={{ fontSize: "var(--text-eyebrow)" }}
              >
                {english ? "Who we are" : "Qui sommes-nous"}
              </p>
              <h2
                id="identity-title"
                className="mt-6 text-balance font-display text-ink-950"
                style={{
                  fontSize: "clamp(2rem, 1.3rem + 2vw, 3.75rem)",
                  lineHeight: 1.03,
                  letterSpacing: "-0.025em",
                }}
              >
                {english ? (
                  <>
                    One centre.
                    <br />
                    One community.
                    <br />
                    <em className="italic text-ember-700">A home in Canada.</em>
                  </>
                ) : (
                  <>
                    Un centre.
                    <br />
                    Une communauté.
                    <br />
                    <em className="italic text-ember-700">Une maison au Canada.</em>
                  </>
                )}
              </h2>
              <p
                className="mt-8 max-w-[52ch] text-fog-700"
                style={{ fontSize: "var(--text-lede)", lineHeight: 1.5 }}
              >
                {english
                  ? "The Centre Communautaire Tchadien du Canada is a registered charity. We accompany the Chadian community in its social, cultural and economic integration in Canada."
                  : "Le Centre Communautaire Tchadien du Canada est un organisme de bienfaisance enregistré. Nous accompagnons la communauté tchadienne dans son intégration sociale, culturelle et économique au Canada."}
              </p>
              <div className="mt-10">
                <ActionLink href={prefix + "/qui-sommes-nous"}>
                  {english ? "Discover our mission" : "Découvrir notre mission"}
                  <ArrowUpRight aria-hidden="true" size={20} />
                </ActionLink>
              </div>
            </div>
            <ul className="grid gap-5 self-center">
              {(
                [
                  {
                    n: "I.",
                    title: english
                      ? "A reference point on arrival"
                      : "Un point de repère à l'arrivée",
                    body: english
                      ? "Where to turn, how to get started, and the people who can help you find your bearings in Canada."
                      : "Où se tourner, par où commencer, et les personnes qui peuvent vous aider à trouver vos repères au Canada.",
                    accent: "bg-ember-600",
                  },
                  {
                    n: "II.",
                    title: english ? "Bridging generations" : "Des liens entre générations",
                    body: english
                      ? "A place where elders pass on their experience and the next generation grows into its identity."
                      : "Un lieu où les aîné·e·s transmettent leur expérience et où la génération suivante grandit dans son identité.",
                    accent: "bg-saffron-500",
                  },
                  {
                    n: "III.",
                    title: english ? "A mission of integration" : "Une mission d'intégration",
                    body: english
                      ? "Social, cultural and economic — three dimensions of the same work, carried together as a community."
                      : "Sociale, culturelle et économique — trois dimensions d'un même travail, porté ensemble comme communauté.",
                    accent: "bg-forest-700",
                  },
                ] as const
              ).map((pillar) => (
                <li
                  key={pillar.n}
                  className="relative flex gap-5 border border-ink-950/10 bg-paper-50 p-5 md:p-6"
                >
                  <span
                    aria-hidden="true"
                    className={`absolute inset-y-0 left-0 w-1 ${pillar.accent}`}
                  />
                  <span
                    className="font-display text-ink-950/60 shrink-0"
                    style={{ fontSize: "1.5rem", lineHeight: 1 }}
                    aria-hidden="true"
                  >
                    {pillar.n}
                  </span>
                  <div>
                    <h3
                      className="font-display text-ink-950"
                      style={{
                        fontSize: "clamp(1.1rem, 0.95rem + 0.4vw, 1.4rem)",
                        lineHeight: 1.15,
                      }}
                    >
                      {pillar.title}
                    </h3>
                    <p
                      className="mt-2 text-fog-700"
                      style={{ fontSize: "0.95rem", lineHeight: 1.55 }}
                    >
                      {pillar.body}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <ServiceIndex href={href} />
      <Suspense fallback={null}>
        <UpcomingEvents locale={locale} />
      </Suspense>
      <section
        aria-labelledby="engagement-title"
        className="relative isolate bg-paper-100"
        style={{
          paddingTop: "var(--space-section-md)",
          paddingBottom: "var(--space-section-md)",
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-ink-950/10 to-transparent"
        />
        <div className="mx-auto max-w-xl px-5 md:px-10">
          <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
            <div>
              <div aria-hidden="true" className="mb-6 flex h-1.5 w-24">
                <span className="flex-1 bg-ink-950" />
                <span className="flex-1 bg-saffron-500" />
                <span className="flex-1 bg-ember-600" />
              </div>
              <p
                className="flex items-center gap-3 font-semibold uppercase tracking-[0.14em] text-ember-700 before:h-0.5 before:w-10 before:shrink-0 before:bg-ember-600"
                style={{ fontSize: "var(--text-eyebrow)" }}
              >
                {english ? "Four ways to belong" : "Quatre façons de s'engager"}
              </p>
              <h2
                id="engagement-title"
                className="mt-6 text-balance font-display text-ink-950"
                style={{
                  fontSize: "clamp(2rem, 1.3rem + 2vw, 3.5rem)",
                  lineHeight: 1.05,
                  letterSpacing: "-0.02em",
                }}
              >
                {english ? (
                  <>
                    Join the community <em className="italic text-ember-700">on your terms.</em>
                  </>
                ) : (
                  <>
                    Rejoignez la communauté{" "}
                    <em className="italic text-ember-700">à votre façon.</em>
                  </>
                )}
              </h2>
            </div>
            <p
              className="max-w-[52ch] self-end text-fog-700"
              style={{ fontSize: "var(--text-lede)", lineHeight: 1.5 }}
            >
              {english
                ? "Whether you give an hour, a membership, a partnership or a donation — every form of support lets the Centre keep its doors open to the Chadian community of Canada."
                : "Que vous donniez une heure, une adhésion, un partenariat ou un don — chaque forme de soutien permet au Centre de rester ouvert à la communauté tchadienne du Canada."}
            </p>
          </div>
          <ul className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {(
              [
                {
                  n: "01",
                  path: "/devenir-membre",
                  accent: "ember",
                  dotClass: "bg-ember-600",
                  labelClass: "text-ember-700",
                  role: english ? "Member" : "Membre",
                  title: english ? "Become a member" : "Adhérer au Centre",
                  blurb: english
                    ? "Join the Centre officially, support its mandate and take part in community decisions."
                    : "Devenez membre officiel du Centre, soutenez son mandat et prenez part aux décisions de la communauté.",
                  cta: english ? "Join the Centre" : "Devenir membre",
                },
                {
                  n: "02",
                  path: "/devenir-benevole",
                  accent: "saffron",
                  dotClass: "bg-saffron-500",
                  labelClass: "text-saffron-700",
                  role: english ? "Volunteer" : "Bénévole",
                  title: english ? "Give your time" : "Donner de son temps",
                  blurb: english
                    ? "Lend your hours to the projects and events that bring the Chadian community of Canada to life."
                    : "Donnez de votre temps aux projets et événements qui animent la communauté tchadienne du Canada.",
                  cta: english ? "Become a volunteer" : "Devenir bénévole",
                },
                {
                  n: "03",
                  path: "/contact?sujet=partenariat",
                  accent: "ink",
                  dotClass: "bg-ink-950",
                  labelClass: "text-ink-800",
                  role: english ? "Partner" : "Partenaire",
                  title: english ? "Build with us" : "Bâtir ensemble",
                  blurb: english
                    ? "Institution, business or organization — let's build a collaboration that amplifies our collective impact."
                    : "Institution, entreprise ou organisme — construisons une collaboration qui amplifie notre impact collectif.",
                  cta: english ? "Open a conversation" : "Ouvrir la discussion",
                },
                {
                  n: "04",
                  path: "/faire-un-don",
                  accent: "forest",
                  dotClass: "bg-forest-700",
                  labelClass: "text-forest-700",
                  role: english ? "Donor" : "Donateur",
                  title: english ? "Support the mission" : "Soutenir la mission",
                  blurb: english
                    ? "A one-time or monthly gift keeps the Centre's doors open and its programs running for the community."
                    : "Un don ponctuel ou mensuel garde les portes du Centre ouvertes et ses programmes au service de la communauté.",
                  cta: english ? "Make a donation" : "Faire un don",
                },
              ] as const
            ).map((card) => (
              <li key={card.n} className="group relative flex">
                <a
                  href={prefix + card.path}
                  className="relative flex w-full flex-col bg-paper-50 p-6 ring-1 ring-ink-950/10 transition duration-300 hover:-translate-y-0.5 hover:bg-paper-50 hover:ring-ink-950/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember-600 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                >
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 ${card.dotClass} transition-transform duration-500 group-hover:scale-x-100 motion-reduce:transition-none`}
                  />
                  <div className="flex items-start justify-between gap-4">
                    <span
                      className={`font-semibold uppercase tracking-[0.2em] ${card.labelClass}`}
                      style={{ fontSize: "var(--text-eyebrow)" }}
                    >
                      <span
                        className={`mr-2 inline-block h-1.5 w-1.5 rounded-full align-middle ${card.dotClass}`}
                        aria-hidden="true"
                      />
                      {card.role}
                    </span>
                    <span
                      aria-hidden="true"
                      className="font-display text-fog-600"
                      style={{ fontSize: "1.25rem", lineHeight: 1 }}
                    >
                      {card.n}
                    </span>
                  </div>
                  <h3
                    className="mt-6 font-display text-ink-950"
                    style={{
                      fontSize: "clamp(1.3rem, 1.05rem + 0.6vw, 1.75rem)",
                      lineHeight: 1.1,
                      letterSpacing: "-0.01em",
                    }}
                  >
                    {card.title}
                  </h3>
                  <p
                    className="mt-3 text-fog-700"
                    style={{ fontSize: "0.95rem", lineHeight: 1.55 }}
                  >
                    {card.blurb}
                  </p>
                  <span className="mt-auto flex items-center gap-2 pt-8 text-sm font-semibold text-ink-950">
                    <span className="underline-offset-4 group-hover:underline">{card.cta}</span>
                    <ArrowUpRight
                      aria-hidden="true"
                      size={16}
                      className={`${card.labelClass} transition-transform duration-300 motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5`}
                    />
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-ink-950/10 pt-8 text-sm text-fog-700">
            <span>{english ? "Already a member?" : "Déjà membre ?"}</span>
            <a
              href={prefix + "/compte"}
              className="inline-flex items-center gap-1.5 font-semibold text-ember-700 underline underline-offset-4 decoration-ember-600/40 transition hover:decoration-ember-600"
            >
              {english ? "Sign in to your account" : "Accéder à votre espace"}
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
            <span aria-hidden="true" className="h-4 w-px bg-ink-950/15" />
            <a
              href={prefix + "/qui-sommes-nous"}
              className="inline-flex items-center gap-1.5 font-semibold text-ink-950 underline underline-offset-4 decoration-ink-950/20 transition hover:decoration-ink-950"
            >
              {english ? "Learn about our mission" : "Découvrir notre mission"}
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
      <section
        aria-labelledby="donate-title"
        className="relative isolate overflow-hidden bg-ink-950 text-paper-50"
        style={{
          paddingTop: "var(--space-section-md)",
          paddingBottom: "var(--space-section-md)",
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 top-0 h-80 w-80 rounded-full bg-ember-600/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 bottom-0 h-80 w-80 rounded-full bg-saffron-500/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-saffron-500/40 to-transparent"
        />
        <div className="relative mx-auto max-w-xl px-5 md:px-10">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-end lg:gap-20">
            <div>
              <p
                className="flex items-center gap-3 font-semibold uppercase tracking-[0.14em] text-saffron-500 before:h-0.5 before:w-10 before:shrink-0 before:bg-saffron-500"
                style={{ fontSize: "var(--text-eyebrow)" }}
              >
                {english ? "Support the Centre" : "Soutenir le Centre"}
              </p>
              <h2
                id="donate-title"
                className="mt-6 text-balance font-display"
                style={{
                  fontSize: "clamp(2.25rem, 1.4rem + 2.3vw, 4.5rem)",
                  lineHeight: 1.02,
                  letterSpacing: "-0.03em",
                }}
              >
                {english ? (
                  <>
                    Every gift keeps the doors <em className="italic text-saffron-300">open.</em>
                  </>
                ) : (
                  <>
                    Chaque don garde les portes{" "}
                    <em className="italic text-saffron-300">ouvertes.</em>
                  </>
                )}
              </h2>
              <p
                className="mt-8 max-w-[52ch] text-paper-300"
                style={{ fontSize: "var(--text-lede)", lineHeight: 1.5 }}
              >
                {english
                  ? "The Centre is a registered charity. Your donation — one-time or monthly — funds the welcome, the referrals, the gatherings, and the daily work of integration for the Chadian community in Canada."
                  : "Le Centre est un organisme de bienfaisance enregistré. Votre don — ponctuel ou mensuel — finance l'accueil, l'orientation, les rassemblements, et le travail quotidien d'intégration pour la communauté tchadienne au Canada."}
              </p>
              <div className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-3">
                <a
                  href={prefix + "/faire-un-don"}
                  className="group inline-flex items-center gap-2 rounded-full bg-ember-600 px-6 py-3.5 text-sm font-semibold text-paper-50 transition hover:bg-ember-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron-500"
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
                  className="inline-flex items-center gap-2 rounded-full border border-paper-50/25 px-5 py-3 text-sm font-semibold text-paper-50 transition hover:border-saffron-500 hover:text-saffron-300"
                >
                  <span>{english ? "Give monthly" : "Donner chaque mois"}</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </a>
              </div>
            </div>
            <ul className="space-y-4 lg:border-l lg:border-paper-50/15 lg:pl-10">
              {(
                [
                  {
                    label: english ? "Registered charity" : "Organisme enregistré",
                    body: english
                      ? "Donations are processed by the Centre, a registered Canadian charity."
                      : "Les dons sont traités par le Centre, organisme de bienfaisance enregistré au Canada.",
                  },
                  {
                    label: english ? "One-time or monthly" : "Ponctuel ou mensuel",
                    body: english
                      ? "Choose the pace that fits you — a monthly gift is the most useful kind of support."
                      : "Choisissez le rythme qui vous convient — un don mensuel est le soutien le plus utile.",
                  },
                  {
                    label: english ? "Where it goes" : "Ce que ça finance",
                    body: english
                      ? "Welcoming newcomers, running cultural events, and keeping the Centre's day-to-day operations running."
                      : "Accueillir les nouveaux arrivants, organiser les événements culturels, et faire tourner le quotidien du Centre.",
                  },
                ] as const
              ).map((item) => (
                <li key={item.label} className="border-l-2 border-saffron-500/60 pl-4">
                  <p
                    className="font-semibold uppercase tracking-[0.12em] text-saffron-300"
                    style={{ fontSize: "var(--text-eyebrow)" }}
                  >
                    {item.label}
                  </p>
                  <p
                    className="mt-2 text-paper-300"
                    style={{ fontSize: "0.95rem", lineHeight: 1.55 }}
                  >
                    {item.body}
                  </p>
                </li>
              ))}
            </ul>
          </div>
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
        className="relative isolate bg-paper-100"
        style={{
          paddingTop: "var(--space-section-sm)",
          paddingBottom: "var(--space-section-sm)",
        }}
      >
        <div className="mx-auto max-w-xl px-5 md:px-10">
          <div className="grid items-center gap-8 border border-ink-950/10 bg-paper-50 p-8 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:p-12">
            <div>
              <p
                className="flex items-center gap-3 font-semibold uppercase tracking-[0.14em] text-ember-700 before:h-0.5 before:w-10 before:shrink-0 before:bg-ember-600"
                style={{ fontSize: "var(--text-eyebrow)" }}
              >
                {english ? "Stay close to the Centre" : "Restez proches du Centre"}
              </p>
              <h2
                id="newsletter-title"
                className="mt-5 text-balance font-display text-ink-950"
                style={{
                  fontSize: "clamp(1.5rem, 1.1rem + 1.2vw, 2.5rem)",
                  lineHeight: 1.1,
                  letterSpacing: "-0.02em",
                }}
              >
                {english
                  ? "The newsletter — events, news, and moments from the community."
                  : "L'infolettre — événements, nouvelles et moments de la communauté."}
              </h2>
              <p
                className="mt-4 max-w-[52ch] text-fog-700"
                style={{ fontSize: "1rem", lineHeight: 1.55 }}
              >
                {english
                  ? "A short email when there's something worth your time. No spam, unsubscribe anytime."
                  : "Un courriel court quand il y a quelque chose qui vaut votre temps. Aucun spam, désabonnement en tout temps."}
              </p>
            </div>
            <div className="flex md:justify-end">
              <a
                href={prefix + "/infolettre"}
                className="group inline-flex items-center gap-2 rounded-full bg-ink-950 px-6 py-3.5 text-sm font-semibold text-paper-50 transition hover:bg-ember-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember-600"
              >
                <span>{english ? "Subscribe to the newsletter" : "S'abonner à l'infolettre"}</span>
                <ArrowUpRight
                  size={18}
                  aria-hidden="true"
                  className="transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
                />
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
